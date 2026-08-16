import { IsIn, IsOptional, IsString } from 'class-validator';
import { BD_DIVISIONS, OrganizationType } from '../organization.schema';

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  nidNumber?: string;

  @IsOptional()
  @IsString()
  tradeLicenseNumber?: string;

  @IsOptional()
  @IsIn(Object.values(OrganizationType))
  organizationType?: OrganizationType;

  @IsOptional()
  @IsIn(BD_DIVISIONS)
  division?: string;

  @IsOptional()
  @IsString()
  district?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  websiteOrFacebook?: string;
}
