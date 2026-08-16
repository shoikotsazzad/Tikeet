import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Organization,
  OrganizationDocument,
  OrganizationStatus,
  OrganizationType,
} from './organization.schema';
import { UpdateOrganizationDto } from './dto/update-organization.dto';

interface CreateOrganizationInput {
  name: string;
  ownerUser: string;
  description?: string;
  verificationDocuments?: string[];
  status?: OrganizationStatus;
  nidNumber: string;
  tradeLicenseNumber?: string;
  organizationType: OrganizationType;
  division: string;
  district: string;
  address: string;
  websiteOrFacebook?: string;
}

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization.name)
    private readonly orgModel: Model<OrganizationDocument>,
  ) {}

  create(data: CreateOrganizationInput) {
    return this.orgModel.create({
      ...data,
      status: data.status ?? OrganizationStatus.PENDING,
    });
  }

  findAll() {
    return this.orgModel
      .find()
      .sort({ createdAt: -1 })
      .populate('ownerUser', 'name email');
  }

  findPending() {
    return this.orgModel
      .find({ status: OrganizationStatus.PENDING })
      .populate('ownerUser', 'name email');
  }

  async findById(id: string) {
    const org = await this.orgModel.findById(id);
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async review(
    id: string,
    reviewerId: string,
    approve: boolean,
    reason?: string,
  ) {
    const org = await this.orgModel.findByIdAndUpdate(
      id,
      {
        status: approve
          ? OrganizationStatus.VERIFIED
          : OrganizationStatus.REJECTED,
        reviewedBy: reviewerId,
        rejectionReason: approve ? undefined : reason,
      },
      { new: true },
    );
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async setSuspended(id: string, suspended: boolean) {
    const org = await this.orgModel.findByIdAndUpdate(
      id,
      {
        status: suspended
          ? OrganizationStatus.SUSPENDED
          : OrganizationStatus.VERIFIED,
      },
      { new: true },
    );
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async updateOwn(organizationId: string, dto: UpdateOrganizationDto) {
    const org = await this.orgModel.findById(organizationId);
    if (!org) throw new NotFoundException('Organization not found');

    // See the identical fix/comment in events.service.ts#update — a
    // class-validator DTO instance carries every declared-but-unsent
    // optional field as an own `undefined` property, and a bare
    // Object.assign would wipe untouched required fields on save.
    const definedUpdates = JSON.parse(JSON.stringify(dto));
    Object.assign(org, definedUpdates);
    if (org.status === OrganizationStatus.VERIFIED) {
      org.status = OrganizationStatus.PENDING;
      org.rejectionReason = undefined;
    }
    return org.save();
  }
}
