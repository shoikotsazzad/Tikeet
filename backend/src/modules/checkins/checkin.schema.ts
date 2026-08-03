import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum CheckinResult {
  SUCCESS = 'success',
  DUPLICATE = 'duplicate',
  INVALID = 'invalid',
}

export type CheckInDocument = CheckIn & Document;

@Schema({ timestamps: true })
export class CheckIn {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  event: Types.ObjectId;

  @Prop({ required: true })
  ticketCode: string;

  @Prop({ type: String, enum: CheckinResult, required: true })
  result: CheckinResult;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  scannedBy?: Types.ObjectId;
}

export const CheckInSchema = SchemaFactory.createForClass(CheckIn);
