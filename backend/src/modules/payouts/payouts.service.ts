import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payout, PayoutDocument } from './payout.schema';
import { Event, EventDocument } from '../events/event.schema';
import { Order, OrderDocument, OrderStatus } from '../orders/order.schema';
import {
  Organization,
  OrganizationDocument,
} from '../organizations/organization.schema';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class PayoutsService {
  constructor(
    @InjectModel(Payout.name) private readonly payoutModel: Model<PayoutDocument>,
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    @InjectModel(Organization.name)
    private readonly orgModel: Model<OrganizationDocument>,
    private readonly settingsService: SettingsService,
  ) {}

  async getBalance(organizationId: string) {
    const settings = await this.settingsService.get();
    const commissionRatePercent = settings.commissionRatePercent;

    const events = await this.eventModel
      .find({ organization: organizationId })
      .select('_id');
    const eventIds = events.map((e) => e._id);

    const revenueAgg = await this.orderModel.aggregate([
      { $match: { event: { $in: eventIds }, status: OrderStatus.VERIFIED } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total ?? 0;
    const commission = Math.round((totalRevenue * commissionRatePercent) / 100);
    const netEarned = totalRevenue - commission;

    const paidAgg = await this.payoutModel.aggregate([
      { $match: { organization: new Types.ObjectId(organizationId) } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const alreadyPaid = paidAgg[0]?.total ?? 0;

    return {
      totalRevenue,
      commissionRatePercent,
      commission,
      netEarned,
      alreadyPaid,
      outstandingBalance: netEarned - alreadyPaid,
    };
  }

  createPayout(
    organizationId: string,
    amount: number,
    note: string | undefined,
    paidByUserId: string,
  ) {
    return this.payoutModel.create({
      organization: organizationId,
      amount,
      note,
      paidBy: paidByUserId,
    });
  }

  listForOrganization(organizationId: string) {
    return this.payoutModel
      .find({ organization: organizationId })
      .sort({ createdAt: -1 })
      .populate('paidBy', 'name');
  }

  async listAllBalances() {
    const orgs = await this.orgModel.find().select('name status');
    return Promise.all(
      orgs.map(async (org) => ({
        organization: { _id: org._id, name: org.name, status: org.status },
        ...(await this.getBalance(org._id.toString())),
      })),
    );
  }
}
