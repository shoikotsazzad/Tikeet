import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CheckinsService } from './checkins.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from '../users/user.schema';

@Controller('checkins')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STAFF, UserRole.ORGANIZER, UserRole.ADMIN)
export class CheckinsController {
  constructor(private readonly checkinsService: CheckinsService) {}

  @Post('scan')
  scan(
    @Body('eventId') eventId: string,
    @Body('ticketCode') ticketCode: string,
    @Body('signedToken') signedToken: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.checkinsService.scan(
      eventId,
      ticketCode,
      signedToken,
      user.userId,
    );
  }

  @Post('scan-manual')
  scanManual(
    @Body('eventId') eventId: string,
    @Body('ticketCode') ticketCode: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.checkinsService.scanManual(eventId, ticketCode, user.userId);
  }

  @Get()
  findByEvent(@Query('eventId') eventId: string) {
    return this.checkinsService.findByEvent(eventId);
  }
}
