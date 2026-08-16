import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument, EventStatus } from './event.schema';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { UserRole } from '../users/user.schema';

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name) private readonly eventModel: Model<EventDocument>,
  ) {}

  async create(organizationId: string, dto: CreateEventDto) {
    const baseSlug = slugify(dto.title);
    let slug = baseSlug;
    let suffix = 1;
    while (await this.eventModel.exists({ slug })) {
      slug = `${baseSlug}-${suffix++}`;
    }
    return this.eventModel.create({
      ...dto,
      slug,
      organization: organizationId,
      status: EventStatus.PENDING,
    });
  }

  findPublic(filters: { category?: string; isFeatured?: boolean }) {
    const query: Record<string, unknown> = { status: EventStatus.APPROVED };
    if (filters.category) query.category = filters.category;
    if (filters.isFeatured !== undefined) query.isFeatured = filters.isFeatured;
    return this.eventModel
      .find(query)
      .sort({ startDate: 1 })
      .populate('organization', 'name');
  }

  async findBySlug(slug: string) {
    const event = await this.eventModel
      .findOne({ slug, status: EventStatus.APPROVED })
      .populate('organization', 'name');
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async findById(id: string) {
    const event = await this.eventModel.findById(id);
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  findByOrganization(organizationId: string) {
    return this.eventModel
      .find({ organization: organizationId })
      .sort({ createdAt: -1 });
  }

  findPending() {
    return this.eventModel
      .find({ status: EventStatus.PENDING })
      .populate('organization', 'name');
  }

  async update(id: string, organizationId: string, dto: UpdateEventDto) {
    const event = await this.eventModel.findOne({
      _id: id,
      organization: organizationId,
    });
    if (!event) throw new NotFoundException('Event not found');

    const wasApproved = event.status === EventStatus.APPROVED;
    // `dto` is a class-validator/class-transformer instance where every
    // declared-but-unsent optional field is still an own property set to
    // `undefined` (TS class-field semantics) — a plain Object.assign would
    // copy those and wipe out untouched fields on the document, so only
    // the keys actually present in the request are applied.
    const definedUpdates = JSON.parse(JSON.stringify(dto));
    Object.assign(event, definedUpdates);
    if (wasApproved) {
      event.status = EventStatus.PENDING;
      event.rejectionReason = undefined;
    }
    return event.save();
  }

  async remove(
    id: string,
    requester: { role: UserRole; organizationId?: string },
  ) {
    if (requester.role === UserRole.ADMIN) {
      const event = await this.eventModel.findByIdAndDelete(id);
      if (!event) throw new NotFoundException('Event not found');
      return { success: true };
    }

    const event = await this.eventModel.findOne({
      _id: id,
      organization: requester.organizationId,
    });
    if (!event) throw new NotFoundException('Event not found');
    if (event.status === EventStatus.APPROVED) {
      throw new ForbiddenException(
        'Live events can only be removed by an admin',
      );
    }
    await event.deleteOne();
    return { success: true };
  }

  async setBanner(id: string, organizationId: string, bannerPath: string) {
    const event = await this.eventModel.findOneAndUpdate(
      { _id: id, organization: organizationId },
      { bannerImage: bannerPath },
      { new: true },
    );
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async review(id: string, approve: boolean, reason?: string) {
    const event = await this.eventModel.findByIdAndUpdate(
      id,
      {
        status: approve ? EventStatus.APPROVED : EventStatus.REJECTED,
        rejectionReason: approve ? undefined : reason,
      },
      { new: true },
    );
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }
}
