import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum UserRole {
  CUSTOMER = 'customer',
  ORGANIZER = 'organizer',
  STAFF = 'staff',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  phone?: string;

  @Prop({ type: String, enum: UserRole, default: UserRole.CUSTOMER })
  role: UserRole;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Organization' })
  organization?: Types.ObjectId;

  @Prop({ type: [MongooseSchema.Types.ObjectId], ref: 'Event', default: [] })
  assignedEvents: Types.ObjectId[];

  @Prop({ default: true })
  isActive: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
