import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/user.schema';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('analytics')
  @Roles(UserRole.ADMIN)
  analytics() {
    return this.adminService.getAnalytics();
  }

  @Get('audit-logs')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  auditLogs() {
    return this.adminService.findAuditLogs();
  }
}
