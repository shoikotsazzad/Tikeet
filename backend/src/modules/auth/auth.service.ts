import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { UserDocument, UserRole } from '../users/user.schema';
import { RegisterDto } from './dto/register.dto';
import { OrganizerRegisterDto } from './dto/organizer-register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly organizationsService: OrganizationsService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      email: dto.email,
      password: dto.password,
      name: dto.name,
      phone: dto.phone,
      role: UserRole.CUSTOMER,
    });
    return this.buildAuthResult(user);
  }

  async registerOrganizer(dto: OrganizerRegisterDto, documentPath: string) {
    const user = await this.usersService.create({
      email: dto.email,
      password: dto.password,
      name: dto.name,
      phone: dto.phone,
      role: UserRole.ORGANIZER,
    });
    const organization = await this.organizationsService.create({
      name: dto.organizationName,
      description: dto.organizationDescription,
      ownerUser: user._id.toString(),
      verificationDocuments: [documentPath],
      nidNumber: dto.nidNumber,
      tradeLicenseNumber: dto.tradeLicenseNumber,
      organizationType: dto.organizationType,
      division: dto.division,
      district: dto.district,
      address: dto.address,
      websiteOrFacebook: dto.websiteOrFacebook,
    });
    user.organization = organization._id as any;
    await user.save();
    return this.buildAuthResult(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');
    return this.buildAuthResult(user);
  }

  private buildAuthResult(user: UserDocument) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      organizationId: user.organization?.toString(),
    };
    const accessToken = this.jwtService.sign(payload);
    return {
      accessToken,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        organization: user.organization,
      },
    };
  }
}
