import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument, UserRole } from './user.schema';

interface CreateUserInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: UserRole;
  organization?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  async create(data: CreateUserInput) {
    const email = data.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.userModel.create({
      email,
      passwordHash,
      name: data.name,
      phone: data.phone,
      role: data.role ?? UserRole.CUSTOMER,
      organization: data.organization,
    });
  }

  findByEmailWithPassword(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase() })
      .select('+passwordHash');
  }

  async findById(id: string) {
    const user = await this.userModel
      .findById(id)
      .populate('assignedEvents', 'title venue');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  findAll() {
    return this.userModel.find().sort({ createdAt: -1 });
  }

  findByRole(role: UserRole) {
    return this.userModel.find({ role }).sort({ createdAt: -1 });
  }

  findStaffByOrganization(organizationId: string) {
    return this.userModel
      .find({ role: UserRole.STAFF, organization: organizationId })
      .populate('assignedEvents', 'title')
      .sort({ createdAt: -1 });
  }

  async setActive(id: string, isActive: boolean) {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { isActive },
      { new: true },
    );
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateRole(id: string, role: UserRole) {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { role },
      { new: true },
    );
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async assignStaffToEvent(staffId: string, eventId: string) {
    const user = await this.userModel.findByIdAndUpdate(
      staffId,
      { $addToSet: { assignedEvents: eventId } },
      { new: true },
    );
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async createStaffForOrganization(data: {
    email: string;
    password: string;
    name: string;
    organization: string;
    eventIds?: string[];
  }) {
    const email = data.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await this.userModel.create({
      email,
      passwordHash,
      name: data.name,
      role: UserRole.STAFF,
      organization: data.organization,
      assignedEvents: data.eventIds ?? [],
    });
    // .create() returns passwordHash regardless of the schema's
    // `select: false` (that only applies to find/findOne queries), so it
    // must be stripped explicitly before this reaches an API response.
    const sanitized = await this.userModel.findById(created._id);
    if (!sanitized) throw new NotFoundException('User not found');
    return sanitized;
  }

  async createModerator(data: {
    email: string;
    password: string;
    name: string;
  }) {
    const email = data.email.toLowerCase();
    const existing = await this.userModel.findOne({ email });
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await this.userModel.create({
      email,
      passwordHash,
      name: data.name,
      role: UserRole.MODERATOR,
    });
    const sanitized = await this.userModel.findById(created._id);
    if (!sanitized) throw new NotFoundException('User not found');
    return sanitized;
  }
}
