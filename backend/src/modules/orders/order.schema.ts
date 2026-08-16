import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum OrderStatus {
  PENDING_PAYMENT = 'pending_payment',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export enum PaymentMethod {
  BKASH = 'bkash',
}

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  customer: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Event', required: true })
  event: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, required: true })
  ticketTypeId: Types.ObjectId;

  @Prop({ required: true })
  ticketTypeName: string;

  @Prop({ required: true })
  quantity: number;

  @Prop({ required: true })
  unitPrice: number;

  @Prop({ required: true })
  totalPrice: number;

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.BKASH })
  paymentMethod: PaymentMethod;

  @Prop({ required: true })
  trxId: string;

  @Prop({
    type: String,
    enum: OrderStatus,
    default: OrderStatus.PENDING_PAYMENT,
  })
  status: OrderStatus;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  verifiedBy?: Types.ObjectId;

  @Prop()
  verifiedAt?: Date;

  @Prop()
  rejectionReason?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
