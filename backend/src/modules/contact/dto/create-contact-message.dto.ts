import { IsEmail, IsString } from 'class-validator';

export class CreateContactMessageDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  message: string;
}
