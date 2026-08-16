import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Model, Types } from 'mongoose';
import { Order, OrderDocument, OrderStatus } from './order.schema';
import { Event, EventDocument } from '../events/event.schema';
import { TicketsService } from '../tickets/tickets.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UserRole } from '../users/user.schema';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
    @InjectConnection() private readonly connection: Connection,
    private readonly ticketsService: TicketsService,
  ) {}

  async create(customerId: string, dto: CreateOrderDto) {
    const event = await this.eventModel.findById(dto.eventId);
    if (!event) throw new NotFoundException('Event not found');

    const ticketType = event.ticketTypes.find(
      (t) => t._id?.toString() === dto.ticketTypeId,
    );
    if (!ticketType) throw new NotFoundException('Ticket type not found');

    const available = ticketType.quantity - ticketType.sold;
    if (dto.quantity > available) {
      throw new BadRequestException('Not enough tickets available');
    }

    return this.orderModel.create({
      customer: customerId,
      event: dto.eventId,
      ticketTypeId: ticketType._id,
      ticketTypeName: ticketType.name,
      quantity: dto.quantity,
      unitPrice: ticketType.price,
      totalPrice: ticketType.price * dto.quantity,
      trxId: dto.trxId,
      status: OrderStatus.PENDING_PAYMENT,
    });
  }

  findMine(customerId: string) {
    return this.orderModel
      .find({ customer: customerId })
      .sort({ createdAt: -1 })
      .populate('event', 'title bannerImage startDate slug');
  }

  async findByOrganizationId(organizationId: string) {
    const events = await this.eventModel
      .find({ organization: organizationId })
      .select('_id');
    const eventIds = events.map((e) => e._id);
    return this.orderModel
      .find({ event: { $in: eventIds } })
      .sort({ createdAt: -1 })
      .populate('customer', 'name email')
      .populate('event', 'title');
  }

  async getOrganizationStats(organizationId: string) {
    const events = await this.eventModel
      .find({ organization: organizationId })
      .select('_id');
    const eventIds = events.map((e) => e._id);

    const [totals, byDay] = await Promise.all([
      this.orderModel.aggregate([
        { $match: { event: { $in: eventIds }, status: OrderStatus.VERIFIED } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalPrice' },
            ticketsSold: { $sum: '$quantity' },
            orderCount: { $sum: 1 },
          },
        },
      ]),
      this.orderModel.aggregate([
        { $match: { event: { $in: eventIds }, status: OrderStatus.VERIFIED } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$totalPrice' },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return {
      totalRevenue: totals[0]?.totalRevenue ?? 0,
      ticketsSold: totals[0]?.ticketsSold ?? 0,
      orderCount: totals[0]?.orderCount ?? 0,
      revenueByDay: byDay.map((d) => ({ date: d._id, revenue: d.revenue })),
    };
  }

  async findById(id: string) {
    const order = await this.orderModel.findById(id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  private async assertCanVerify(
    order: OrderDocument,
    verifierRole: UserRole,
    verifierOrganizationId?: string,
  ) {
    if (verifierRole !== UserRole.ORGANIZER) return;
    const event = await this.eventModel.findById(order.event).select(
      'organization',
    );
    if (!event || event.organization.toString() !== verifierOrganizationId) {
      throw new ForbiddenException('Not your event');
    }
  }

  async verify(
    id: string,
    verifierId: string,
    approve: boolean,
    reason: string | undefined,
    verifierRole: UserRole,
    verifierOrganizationId?: string,
  ) {
    if (!approve) {
      const existing = await this.orderModel.findById(id);
      if (!existing) throw new NotFoundException('Order not found');
      await this.assertCanVerify(existing, verifierRole, verifierOrganizationId);

      const order = await this.orderModel.findByIdAndUpdate(
        id,
        {
          status: OrderStatus.REJECTED,
          verifiedBy: verifierId,
          verifiedAt: new Date(),
          rejectionReason: reason,
        },
        { new: true },
      );
      if (!order) throw new NotFoundException('Order not found');
      return { order, tickets: [] };
    }

    const session = await this.connection.startSession();
    try {
      let verifiedOrder: OrderDocument | null = null;
      let generatedTickets: Awaited<
        ReturnType<TicketsService['generateForOrder']>
      > = [];
      await session.withTransaction(async () => {
        const order = await this.orderModel.findById(id).session(session);
        if (!order) throw new NotFoundException('Order not found');
        if (order.status !== OrderStatus.PENDING_PAYMENT) {
          throw new BadRequestException('Order already processed');
        }

        const eventForCapacity = await this.eventModel
          .findById(order.event)
          .session(session);
        if (!eventForCapacity) throw new NotFoundException('Event not found');
        if (
          verifierRole === UserRole.ORGANIZER &&
          eventForCapacity.organization.toString() !== verifierOrganizationId
        ) {
          throw new ForbiddenException('Not your event');
        }
        const ticketType = eventForCapacity.ticketTypes.find(
          (t) => t._id?.toString() === order.ticketTypeId.toString(),
        );
        if (!ticketType) {
          throw new NotFoundException('Ticket type not found');
        }

        // Atomic guard: only increment 'sold' if the current value is low
        // enough that adding this order's quantity won't exceed capacity.
        // Computed here (not via $expr, which this MongoDB version rejects
        // inside arrayFilters) and enforced by the transaction's isolation —
        // a concurrent verify on the same ticket type causes a write
        // conflict, which `withTransaction` retries from scratch.
        const maxSoldBeforeThisOrder = ticketType.quantity - order.quantity;
        const inventoryResult = await this.eventModel.collection.updateOne(
          { _id: new Types.ObjectId(order.event.toString()) },
          { $inc: { 'ticketTypes.$[t].sold': order.quantity } },
          {
            arrayFilters: [
              {
                't._id': new Types.ObjectId(order.ticketTypeId.toString()),
                't.sold': { $lte: maxSoldBeforeThisOrder },
              },
            ],
            session,
          },
        );
        if (inventoryResult.modifiedCount !== 1) {
          throw new BadRequestException('Not enough tickets remaining');
        }

        const customerId = order.customer.toString();
        const eventId = order.event.toString();

        order.status = OrderStatus.VERIFIED;
        order.verifiedBy = verifierId as unknown as Order['verifiedBy'];
        order.verifiedAt = new Date();
        await order.save({ session });

        // NOTE: populate() mutates `order.customer` in place, replacing the
        // ObjectId with the populated subdocument — so the id must be
        // captured (above) before this call, not read from `order` after.
        const populated = await order.populate<{
          customer: { name: string };
        }>('customer', 'name');

        generatedTickets = await this.ticketsService.generateForOrder(
          order._id.toString(),
          eventId,
          customerId,
          order.quantity,
          populated.customer.name,
          session,
        );

        verifiedOrder = order;
      });
      return { order: verifiedOrder, tickets: generatedTickets };
    } finally {
      await session.endSession();
    }
  }
}
