import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AdminService } from '../admin/admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from '../users/user.schema';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly adminService: AdminService,
  ) {}

  @Post()
  @Roles(UserRole.CUSTOMER)
  create(
    @Body() dto: CreateOrderDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.ordersService.create(user.userId, dto);
  }

  @Get('mine')
  @Roles(UserRole.CUSTOMER)
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.ordersService.findMine(user.userId);
  }

  @Get('organization')
  @Roles(UserRole.ORGANIZER)
  findForOrganization(@CurrentUser() user: AuthenticatedUser) {
    return this.ordersService.findByOrganizationId(user.organizationId!);
  }

  @Get('organization/stats')
  @Roles(UserRole.ORGANIZER)
  getOrganizationStats(@CurrentUser() user: AuthenticatedUser) {
    return this.ordersService.getOrganizationStats(user.organizationId!);
  }

  @Patch(':id/verify')
  @Roles(UserRole.ORGANIZER, UserRole.ADMIN)
  async verify(
    @Param('id') id: string,
    @Body('approve') approve: boolean,
    @Body('reason') reason: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const result = await this.ordersService.verify(
      id,
      user.userId,
      approve,
      reason,
      user.role,
      user.organizationId,
    );
    await this.adminService.logAction(
      user.userId,
      approve ? 'order_verified' : 'order_rejected',
      'Order',
      id,
      reason,
    );
    return result;
  }
}
