import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema, Types } from 'mongoose';

export enum OrganizationStatus {
  PENDING = 'pending_verification',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  SUSPENDED = 'suspended',
}

export enum OrganizationType {
  INDIVIDUAL = 'individual',
  BUSINESS = 'business',
  EDUCATIONAL_INSTITUTION = 'educational_institution',
  CLUB_OR_SOCIETY = 'club_or_society',
  NGO = 'ngo',
  OTHER = 'other',
}

export const BD_DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Sylhet',
  'Rangpur',
  'Mymensingh',
] as const;

export type OrganizationDocument = Organization & Document;

@Schema({ timestamps: true })
export class Organization {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  ownerUser: Types.ObjectId;

  @Prop({ type: [String], default: [] })
  verificationDocuments: string[];

  @Prop({
    type: String,
    enum: OrganizationStatus,
    default: OrganizationStatus.PENDING,
  })
  status: OrganizationStatus;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  reviewedBy?: Types.ObjectId;

  @Prop()
  rejectionReason?: string;

  @Prop({ required: true })
  nidNumber: string;

  @Prop()
  tradeLicenseNumber?: string;

  @Prop({ type: String, enum: OrganizationType, required: true })
  organizationType: OrganizationType;

  @Prop({ type: String, enum: BD_DIVISIONS, required: true })
  division: string;

  @Prop({ required: true })
  district: string;

  @Prop({ required: true })
  address: string;

  @Prop()
  websiteOrFacebook?: string;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);
