import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum DiscountType {
  PERCENTAGE = 'percentage',
  FLAT = 'flat',
}

export type CouponDocument = Coupon & Document;

@Schema({ timestamps: true })
export class Coupon {
  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  code: string;

  @Prop({ type: String, enum: DiscountType, required: true })
  discountType: DiscountType;

  @Prop({ required: true })
  discountValue: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Organization', required: true })
  organization: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Event' })
  event?: Types.ObjectId;

  @Prop({ default: 0 })
  usageCount: number;

  @Prop()
  usageLimit?: number;

  @Prop()
  expiresAt?: Date;
}

export const CouponSchema = SchemaFactory.createForClass(Coupon);
