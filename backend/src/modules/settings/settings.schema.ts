import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class EmailTemplate {
  @Prop({ required: true })
  key: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  body: string;
}

export const EmailTemplateSchema = SchemaFactory.createForClass(EmailTemplate);

export type SettingsDocument = Settings & Document;

@Schema({ timestamps: true })
export class Settings {
  @Prop({ default: 10 })
  commissionRatePercent: number;

  @Prop({ type: [EmailTemplateSchema], default: [] })
  emailTemplates: EmailTemplate[];
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);
