import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum TicketStatus {
  VALID = 'valid',
  CHECKED_IN = 'checked_in',
  VOID = 'void',
}

export type TicketDocument = Ticket & Document;

@Schema({ timestamps: true })
export class Ticket {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Order', required: true })
  order: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Event', required: true })
  event: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  customer: Types.ObjectId;

  @Prop({ required: true, unique: true })
  ticketCode: string;

  @Prop({ required: true })
  signedToken: string;

  @Prop({ type: String, enum: TicketStatus, default: TicketStatus.VALID })
  status: TicketStatus;

  @Prop()
  attendeeName?: string;

  @Prop()
  checkedInAt?: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  checkedInBy?: Types.ObjectId;
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);
