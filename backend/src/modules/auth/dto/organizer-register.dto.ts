import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import {
  BD_DIVISIONS,
  OrganizationType,
} from '../../organizations/organization.schema';

export class OrganizerRegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  organizationName: string;

  @IsOptional()
  @IsString()
  organizationDescription?: string;

  @IsString()
  nidNumber: string;

  @IsOptional()
  @IsString()
  tradeLicenseNumber?: string;

  @IsIn(Object.values(OrganizationType))
  organizationType: OrganizationType;

  @IsIn(BD_DIVISIONS)
  division: string;

  @IsString()
  district: string;

  @IsString()
  address: string;

  @IsOptional()
  @IsString()
  websiteOrFacebook?: string;
}
