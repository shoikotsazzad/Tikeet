import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type PayoutDocument = Payout & Document;

@Schema({ timestamps: true })
export class Payout {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Organization', required: true })
  organization: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop()
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  paidBy: Types.ObjectId;
}

export const PayoutSchema = SchemaFactory.createForClass(Payout);
