import { IsNumber, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  eventId: string;

  @IsString()
  ticketTypeId: string;

  @IsNumber()
  @Min(1)
  quantity: number;

  @IsString()
  trxId: string;
}
