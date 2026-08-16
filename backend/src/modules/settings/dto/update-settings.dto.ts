import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class EmailTemplateDto {
  @IsString()
  key: string;

  @IsString()
  subject: string;

  @IsString()
  body: string;
}

export class UpdateSettingsDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  commissionRatePercent?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmailTemplateDto)
  emailTemplates?: EmailTemplateDto[];
}
