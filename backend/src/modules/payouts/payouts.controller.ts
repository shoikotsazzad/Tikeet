import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { PayoutsService } from './payouts.service';
import { CreatePayoutDto } from './dto/create-payout.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from '../users/user.schema';

@Controller('payouts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Get('organization')
  @Roles(UserRole.ORGANIZER)
  async getMine(@CurrentUser() user: AuthenticatedUser) {
    const [balance, history] = await Promise.all([
      this.payoutsService.getBalance(user.organizationId!),
      this.payoutsService.listForOrganization(user.organizationId!),
    ]);
    return { ...balance, history };
  }

  @Get()
  @Roles(UserRole.ADMIN)
  listAll() {
    return this.payoutsService.listAllBalances();
  }

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() dto: CreatePayoutDto, @CurrentUser() user: AuthenticatedUser) {
    return this.payoutsService.createPayout(
      dto.organizationId,
      dto.amount,
      dto.note,
      user.userId,
    );
  }
}
