import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { OrganizationsService } from './organizations.service';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { AdminService } from '../admin/admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from '../users/user.schema';

@Controller('organizations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.MODERATOR)
export class OrganizationsController {
  constructor(
    private readonly organizationsService: OrganizationsService,
    private readonly adminService: AdminService,
  ) {}

  @Get()
  findAll() {
    return this.organizationsService.findAll();
  }

  @Get('pending')
  findPending() {
    return this.organizationsService.findPending();
  }

  @Get('mine')
  @Roles(UserRole.ORGANIZER)
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.organizationsService.findById(user.organizationId!);
  }

  @Patch('mine')
  @Roles(UserRole.ORGANIZER)
  updateMine(
    @Body() dto: UpdateOrganizationDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.organizationsService.updateOwn(user.organizationId!, dto);
  }

  @Patch(':id/suspend')
  @Roles(UserRole.ADMIN)
  async suspend(
    @Param('id') id: string,
    @Body('suspended') suspended: boolean,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const org = await this.organizationsService.setSuspended(id, suspended);
    await this.adminService.logAction(
      user.userId,
      suspended ? 'organization_suspended' : 'organization_reactivated',
      'Organization',
      id,
    );
    return org;
  }

  @Patch(':id/review')
  async review(
    @Param('id') id: string,
    @Body('approve') approve: boolean,
    @Body('reason') reason: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const org = await this.organizationsService.review(
      id,
      user.userId,
      approve,
      reason,
    );
    await this.adminService.logAction(
      user.userId,
      approve ? 'organization_approved' : 'organization_rejected',
      'Organization',
      id,
      reason,
    );
    return org;
  }
}
