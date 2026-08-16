import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PayoutsController } from './payouts.controller';
import { PayoutsService } from './payouts.service';
import { Payout, PayoutSchema } from './payout.schema';
import { Event, EventSchema } from '../events/event.schema';
import { Order, OrderSchema } from '../orders/order.schema';
import {
  Organization,
  OrganizationSchema,
} from '../organizations/organization.schema';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Payout.name, schema: PayoutSchema },
      { name: Event.name, schema: EventSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Organization.name, schema: OrganizationSchema },
    ]),
    SettingsModule,
  ],
  controllers: [PayoutsController],
  providers: [PayoutsService],
})
export class PayoutsModule {}
