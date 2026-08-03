import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './audit-log.schema';
import { User, UserDocument } from '../users/user.schema';
import {
  Organization,
  OrganizationDocument,
  OrganizationStatus,
} from '../organizations/organization.schema';
import { Event, EventDocument, EventStatus } from '../events/event.schema';
import { Order, OrderDocument, OrderStatus } from '../orders/order.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditLogModel: Model<AuditLogDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Organization.name)
    private readonly orgModel: Model<OrganizationDocument>,
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
  ) {}

  async getAnalytics() {
    const [
      totalUsers,
      totalOrganizations,
      verifiedOrganizations,
      totalEvents,
      approvedEvents,
      pendingEvents,
      totalOrders,
      verifiedOrders,
      revenueAgg,
    ] = await Promise.all([
      this.userModel.countDocuments(),
      this.orgModel.countDocuments(),
      this.orgModel.countDocuments({ status: OrganizationStatus.VERIFIED }),
      this.eventModel.countDocuments(),
      this.eventModel.countDocuments({ status: EventStatus.APPROVED }),
      this.eventModel.countDocuments({ status: EventStatus.PENDING }),
      this.orderModel.countDocuments(),
      this.orderModel.countDocuments({ status: OrderStatus.VERIFIED }),
      this.orderModel.aggregate([
        { $match: { status: OrderStatus.VERIFIED } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
    ]);

    return {
      totalUsers,
      totalOrganizations,
      verifiedOrganizations,
      totalEvents,
      approvedEvents,
      pendingEvents,
      totalOrders,
      verifiedOrders,
      totalRevenue: revenueAgg[0]?.total ?? 0,
    };
  }

  findAuditLogs() {
    return this.auditLogModel
      .find()
      .sort({ createdAt: -1 })
      .limit(200)
      .populate('actor', 'name email role');
  }

  logAction(
    actorId: string,
    action: string,
    targetType?: string,
    targetId?: string,
    notes?: string,
  ) {
    return this.auditLogModel.create({
      actor: actorId,
      action,
      targetType,
      targetId,
      notes,
    });
  }
}
