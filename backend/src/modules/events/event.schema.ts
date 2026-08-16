import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum EventStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Schema({ _id: true })
export class TicketType {
  _id?: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  quantity: number;

  @Prop({ default: 0 })
  sold: number;

  @Prop()
  salesStart?: Date;

  @Prop()
  salesEnd?: Date;
}

export const TicketTypeSchema = SchemaFactory.createForClass(TicketType);

export type EventDocument = Event & Document;

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true, unique: true })
  slug: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  category: string;

  @Prop()
  bannerImage?: string;

  @Prop({ required: true })
  venue: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop()
  endDate?: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Organization', required: true })
  organization: Types.ObjectId;

  @Prop({ type: String, enum: EventStatus, default: EventStatus.PENDING })
  status: EventStatus;

  @Prop()
  rejectionReason?: string;

  @Prop({ default: false })
  isFeatured: boolean;

  @Prop({ type: [TicketTypeSchema], default: [] })
  ticketTypes: TicketType[];
}

export const EventSchema = SchemaFactory.createForClass(Event);
