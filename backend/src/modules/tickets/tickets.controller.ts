import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { EventsService } from '../events/events.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from '../users/user.schema';

@Controller('tickets')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(
    private readonly ticketsService: TicketsService,
    private readonly eventsService: EventsService,
  ) {}

  @Get('mine')
  @Roles(UserRole.CUSTOMER)
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.ticketsService.findByCustomer(user.userId);
  }

  @Get('event/:eventId')
  @Roles(UserRole.ORGANIZER, UserRole.ADMIN)
  async findByEvent(
    @Param('eventId') eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (user.role === UserRole.ORGANIZER) {
      const event = await this.eventsService.findById(eventId);
      if (event.organization.toString() !== user.organizationId) {
        throw new ForbiddenException('Not your event');
      }
    }
    return this.ticketsService.findByEvent(eventId);
  }

  @Get(':ticketCode/qr')
  @Roles(UserRole.CUSTOMER, UserRole.ORGANIZER, UserRole.ADMIN)
  async qr(@Param('ticketCode') ticketCode: string) {
    const ticket = await this.ticketsService.findByCode(ticketCode);
    const qrDataUrl = await this.ticketsService.generateQrDataUrl(
      ticket.ticketCode,
      ticket.signedToken,
    );
    return { qrDataUrl };
  }

  @Post('verify')
  @Roles(UserRole.STAFF, UserRole.ORGANIZER, UserRole.ADMIN)
  verify(
    @Body('ticketCode') ticketCode: string,
    @Body('signedToken') signedToken: string,
  ) {
    return this.ticketsService.verify(ticketCode, signedToken);
  }
}
