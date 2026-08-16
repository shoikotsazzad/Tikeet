import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  actor: Types.ObjectId;

  @Prop({ required: true })
  action: string;

  @Prop()
  targetType?: string;

  @Prop()
  targetId?: string;

  @Prop()
  notes?: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
