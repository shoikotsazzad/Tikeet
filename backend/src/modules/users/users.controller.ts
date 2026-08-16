import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { CreateModeratorDto } from './dto/create-moderator.dto';
import { AdminService } from '../admin/admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../common/types/authenticated-user';
import { UserRole } from './user.schema';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly adminService: AdminService,
  ) {}

  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.usersService.findAll();
  }

  @Get('staff')
  @Roles(UserRole.ORGANIZER)
  findMyStaff(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.findStaffByOrganization(user.organizationId!);
  }

  @Post('staff')
  @Roles(UserRole.ORGANIZER)
  createStaff(
    @Body() dto: CreateStaffDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.usersService.createStaffForOrganization({
      ...dto,
      organization: user.organizationId!,
    });
  }

  @Get('moderators')
  @Roles(UserRole.ADMIN)
  findModerators() {
    return this.usersService.findByRole(UserRole.MODERATOR);
  }

  @Post('moderator')
  @Roles(UserRole.ADMIN)
  createModerator(
    @Body() dto: CreateModeratorDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.usersService.createModerator(dto).then(async (created) => {
      await this.adminService.logAction(
        user.userId,
        'moderator_created',
        'User',
        created._id.toString(),
      );
      return created;
    });
  }

  @Patch(':id/active')
  @Roles(UserRole.ADMIN)
  async setActive(
    @Param('id') id: string,
    @Body('isActive') isActive: boolean,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const result = await this.usersService.setActive(id, isActive);
    await this.adminService.logAction(
      user.userId,
      isActive ? 'user_reactivated' : 'user_suspended',
      'User',
      id,
    );
    return result;
  }

  @Patch(':id/role')
  @Roles(UserRole.ADMIN)
  async updateRole(
    @Param('id') id: string,
    @Body('role') role: UserRole,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const result = await this.usersService.updateRole(id, role);
    await this.adminService.logAction(
      user.userId,
      'user_role_changed',
      'User',
      id,
      `New role: ${role}`,
    );
    return result;
  }
}
