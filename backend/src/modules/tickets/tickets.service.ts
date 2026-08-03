import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { customAlphabet } from 'nanoid';
import * as crypto from 'crypto';
import * as QRCode from 'qrcode';
import { Ticket, TicketDocument, TicketStatus } from './ticket.schema';

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 10);

type VerifyResult =
  | { valid: true; ticket: TicketDocument }
  | { valid: false; reason: 'invalid_signature' | 'not_found' };

@Injectable()
export class TicketsService {
  constructor(
    @InjectModel(Ticket.name)
    private readonly ticketModel: Model<TicketDocument>,
    private readonly configService: ConfigService,
  ) {}

  private sign(ticketCode: string): string {
    const secret = this.configService.getOrThrow<string>(
      'TICKET_SIGNING_SECRET',
    );
    return crypto.createHmac('sha256', secret).update(ticketCode).digest('hex');
  }

  async generateForOrder(
    orderId: string,
    eventId: string,
    customerId: string,
    quantity: number,
    attendeeName: string,
    session?: ClientSession,
  ) {
    const docs = Array.from({ length: quantity }, () => {
      const ticketCode = nanoid();
      return {
        order: orderId,
        event: eventId,
        customer: customerId,
        ticketCode,
        signedToken: this.sign(ticketCode),
        attendeeName,
        status: TicketStatus.VALID,
      };
    });
    return this.ticketModel.create(docs, { session, ordered: true });
  }

  findByOrder(orderId: string) {
    return this.ticketModel.find({ order: orderId });
  }

  findByCustomer(customerId: string) {
    return this.ticketModel
      .find({ customer: customerId })
      .sort({ createdAt: -1 })
      .populate('event', 'title bannerImage startDate venue');
  }

  findByEvent(eventId: string) {
    return this.ticketModel.find({ event: eventId }).sort({ createdAt: -1 });
  }

  async findByCode(ticketCode: string) {
    const ticket = await this.ticketModel.findOne({ ticketCode });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  generateQrDataUrl(ticketCode: string, signedToken: string): Promise<string> {
    return QRCode.toDataURL(`${ticketCode}.${signedToken}`);
  }

  async verify(ticketCode: string, signedToken: string): Promise<VerifyResult> {
    const expected = this.sign(ticketCode);
    if (expected !== signedToken) {
      return { valid: false, reason: 'invalid_signature' };
    }
    const ticket = await this.ticketModel.findOne({ ticketCode });
    if (!ticket) return { valid: false, reason: 'not_found' };
    return { valid: true, ticket };
  }

  async checkIn(ticketCode: string, staffId: string) {
    const ticket = await this.ticketModel.findOne({ ticketCode });
    if (!ticket) throw new NotFoundException('Ticket not found');
    ticket.status = TicketStatus.CHECKED_IN;
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = staffId as unknown as Ticket['checkedInBy'];
    await ticket.save();
    return ticket;
  }
}
