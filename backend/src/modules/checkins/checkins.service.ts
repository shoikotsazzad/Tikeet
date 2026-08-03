import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CheckIn, CheckInDocument, CheckinResult } from './checkin.schema';
import { TicketsService } from '../tickets/tickets.service';
import { TicketStatus } from '../tickets/ticket.schema';

@Injectable()
export class CheckinsService {
  constructor(
    @InjectModel(CheckIn.name)
    private readonly checkinModel: Model<CheckInDocument>,
    private readonly ticketsService: TicketsService,
  ) {}

  async scan(
    eventId: string,
    ticketCode: string,
    signedToken: string,
    staffId: string,
  ) {
    const verification = await this.ticketsService.verify(
      ticketCode,
      signedToken,
    );

    if (!verification.valid || verification.ticket.event.toString() !== eventId) {
      await this.checkinModel.create({
        event: eventId,
        ticketCode,
        result: CheckinResult.INVALID,
        scannedBy: staffId,
      });
      return { result: CheckinResult.INVALID };
    }

    const { ticket } = verification;
    if (ticket.status === TicketStatus.CHECKED_IN) {
      await this.checkinModel.create({
        event: eventId,
        ticketCode,
        result: CheckinResult.DUPLICATE,
        scannedBy: staffId,
      });
      return {
        result: CheckinResult.DUPLICATE,
        checkedInAt: ticket.checkedInAt,
        attendeeName: ticket.attendeeName,
      };
    }

    const checkedInTicket = await this.ticketsService.checkIn(
      ticketCode,
      staffId,
    );
    await this.checkinModel.create({
      event: eventId,
      ticketCode,
      result: CheckinResult.SUCCESS,
      scannedBy: staffId,
    });
    return {
      result: CheckinResult.SUCCESS,
      attendeeName: checkedInTicket.attendeeName,
    };
  }

  /** Manual code-entry fallback (CLAUDE.md: "for damaged QR/camera issues").
   * There's no HMAC signature to check here — the staff member is trusting
   * their own reading of the short code, not a scanned cryptographic
   * payload — so this looks the ticket up directly instead of going
   * through TicketsService.verify(). */
  async scanManual(eventId: string, ticketCode: string, staffId: string) {
    const ticket = await this.ticketsService
      .findByCode(ticketCode)
      .catch(() => null);

    if (!ticket || ticket.event.toString() !== eventId) {
      await this.checkinModel.create({
        event: eventId,
        ticketCode,
        result: CheckinResult.INVALID,
        scannedBy: staffId,
      });
      return { result: CheckinResult.INVALID };
    }

    if (ticket.status === TicketStatus.CHECKED_IN) {
      await this.checkinModel.create({
        event: eventId,
        ticketCode,
        result: CheckinResult.DUPLICATE,
        scannedBy: staffId,
      });
      return {
        result: CheckinResult.DUPLICATE,
        checkedInAt: ticket.checkedInAt,
        attendeeName: ticket.attendeeName,
      };
    }

    const checkedInTicket = await this.ticketsService.checkIn(
      ticketCode,
      staffId,
    );
    await this.checkinModel.create({
      event: eventId,
      ticketCode,
      result: CheckinResult.SUCCESS,
      scannedBy: staffId,
    });
    return {
      result: CheckinResult.SUCCESS,
      attendeeName: checkedInTicket.attendeeName,
    };
  }

  findByEvent(eventId: string) {
    return this.checkinModel.find({ event: eventId }).sort({ createdAt: -1 });
  }
}
