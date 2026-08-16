import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AppModule } from '../app.module';

import { User, UserDocument, UserRole } from '../modules/users/user.schema';
import { UsersService } from '../modules/users/users.service';
import {
  Organization,
  OrganizationDocument,
  OrganizationType,
} from '../modules/organizations/organization.schema';
import { OrganizationsService } from '../modules/organizations/organizations.service';
import { Event, EventDocument } from '../modules/events/event.schema';
import { EventsService } from '../modules/events/events.service';
import { Order, OrderDocument } from '../modules/orders/order.schema';
import { OrdersService } from '../modules/orders/orders.service';
import { Ticket, TicketDocument } from '../modules/tickets/ticket.schema';
import { CheckIn, CheckInDocument } from '../modules/checkins/checkin.schema';
import { CheckinsService } from '../modules/checkins/checkins.service';
import { Coupon, CouponDocument } from '../modules/coupons/coupon.schema';
import { AuditLog, AuditLogDocument } from '../modules/admin/audit-log.schema';
import {
  ContactMessage,
  ContactMessageDocument,
} from '../modules/contact/contact-message.schema';
import { Faq, FaqDocument } from '../modules/faq/faq.schema';
import { CreateEventDto } from '../modules/events/dto/create-event.dto';
import {
  Category,
  CategoryDocument,
} from '../modules/categories/category.schema';
import { Settings, SettingsDocument } from '../modules/settings/settings.schema';
import { Payout, PayoutDocument } from '../modules/payouts/payout.schema';
import { SettingsService } from '../modules/settings/settings.service';
import { PayoutsService } from '../modules/payouts/payouts.service';

const SEED_PASSWORD = 'Tikeet@12345';

interface OrganizerSeed {
  key: string;
  name: string;
  organizationName: string;
  organizationDescription: string;
  nidNumber: string;
  organizationType: OrganizationType;
  division: string;
  district: string;
  address: string;
}

interface EventSeed {
  organizerKey: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  startDate: string;
  bannerImage: string;
  isFeatured?: boolean;
  approve: boolean;
  ticketTypes: { name: string; price: number; quantity: number }[];
}

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  const userModel = app.get<Model<UserDocument>>(getModelToken(User.name));
  const orgModel = app.get<Model<OrganizationDocument>>(
    getModelToken(Organization.name),
  );
  const eventModel = app.get<Model<EventDocument>>(getModelToken(Event.name));
  const orderModel = app.get<Model<OrderDocument>>(getModelToken(Order.name));
  const ticketModel = app.get<Model<TicketDocument>>(
    getModelToken(Ticket.name),
  );
  const checkinModel = app.get<Model<CheckInDocument>>(
    getModelToken(CheckIn.name),
  );
  const couponModel = app.get<Model<CouponDocument>>(
    getModelToken(Coupon.name),
  );
  const auditLogModel = app.get<Model<AuditLogDocument>>(
    getModelToken(AuditLog.name),
  );
  const contactModel = app.get<Model<ContactMessageDocument>>(
    getModelToken(ContactMessage.name),
  );
  const faqModel = app.get<Model<FaqDocument>>(getModelToken(Faq.name));
  const categoryModel = app.get<Model<CategoryDocument>>(
    getModelToken(Category.name),
  );
  const settingsModel = app.get<Model<SettingsDocument>>(
    getModelToken(Settings.name),
  );
  const payoutModel = app.get<Model<PayoutDocument>>(
    getModelToken(Payout.name),
  );

  const usersService = app.get(UsersService);
  const organizationsService = app.get(OrganizationsService);
  const eventsService = app.get(EventsService);
  const ordersService = app.get(OrdersService);
  const checkinsService = app.get(CheckinsService);
  const settingsService = app.get(SettingsService);
  const payoutsService = app.get(PayoutsService);

  console.log('Wiping existing collections...');
  await Promise.all([
    userModel.deleteMany({}),
    orgModel.deleteMany({}),
    eventModel.deleteMany({}),
    orderModel.deleteMany({}),
    ticketModel.deleteMany({}),
    checkinModel.deleteMany({}),
    couponModel.deleteMany({}),
    auditLogModel.deleteMany({}),
    contactModel.deleteMany({}),
    faqModel.deleteMany({}),
    categoryModel.deleteMany({}),
    settingsModel.deleteMany({}),
    payoutModel.deleteMany({}),
  ]);

  // --- Admin & Moderator ---
  console.log('Creating admin & moderator...');
  const admin = await usersService.create({
    email: 'admin@tikeet.com',
    password: SEED_PASSWORD,
    name: 'Tikeet Admin',
    role: UserRole.ADMIN,
  });
  const moderator = await usersService.create({
    email: 'moderator@tikeet.com',
    password: SEED_PASSWORD,
    name: 'Tikeet Moderator',
    role: UserRole.MODERATOR,
  });

  // --- Organizers + Organizations ---
  console.log('Creating organizers & organizations...');
  const organizerSeeds: OrganizerSeed[] = [
    {
      key: 'merchsports',
      name: 'Rafin Ahmed',
      organizationName: 'Merch Sports BD',
      organizationDescription:
        'Corporate and amateur futsal & sports tournaments across Dhaka.',
      nidNumber: '1990123456789',
      organizationType: OrganizationType.BUSINESS,
      division: 'Dhaka',
      district: 'Dhaka',
      address: 'House 12, Road 4, Dhanmondi, Dhaka',
    },
    {
      key: 'rishka',
      name: 'Nusrat Jahan',
      organizationName: 'Rishka Connects',
      organizationDescription:
        'Concert and live music event production across Bangladesh.',
      nidNumber: '1991223456780',
      organizationType: OrganizationType.BUSINESS,
      division: 'Dhaka',
      district: 'Gazipur',
      address: 'Plot 5, Sector 7, Uttara, Gazipur',
    },
    {
      key: 'dhakamakers',
      name: 'Tanvir Hasan',
      organizationName: 'Dhaka Makers',
      organizationDescription:
        'Craft workshops, film festivals, and creative community events.',
      nidNumber: '1992334456781',
      organizationType: OrganizationType.CLUB_OR_SOCIETY,
      division: 'Dhaka',
      district: 'Dhaka',
      address: 'House 3, Road 27, Banani, Dhaka',
    },
    {
      key: 'campusevents',
      name: 'Farzana Islam',
      organizationName: 'Campus Events Bangladesh',
      organizationDescription:
        'University and school fests, tech competitions, and talks.',
      nidNumber: '1993445456782',
      organizationType: OrganizationType.EDUCATIONAL_INSTITUTION,
      division: 'Chattogram',
      district: 'Chattogram',
      address: 'Chattogram University Campus, Chattogram',
    },
    {
      key: 'aarong',
      name: 'Shafiqul Karim',
      organizationName: 'Aarong Experiences',
      organizationDescription:
        'Lifestyle festivals and retail brand experience events.',
      nidNumber: '1994556456783',
      organizationType: OrganizationType.BUSINESS,
      division: 'Dhaka',
      district: 'Dhaka',
      address: '75 Mohakhali C/A, Dhaka',
    },
  ];

  const organizerUsers: Record<string, UserDocument> = {};
  const organizations: Record<string, OrganizationDocument> = {};

  let organizerIndex = 1;
  for (const seed of organizerSeeds) {
    const user = await usersService.create({
      email: `organizer${organizerIndex}@tikeet.com`,
      password: SEED_PASSWORD,
      name: seed.name,
      role: UserRole.ORGANIZER,
    });
    const org = await organizationsService.create({
      name: seed.organizationName,
      description: seed.organizationDescription,
      ownerUser: user._id.toString(),
      nidNumber: seed.nidNumber,
      organizationType: seed.organizationType,
      division: seed.division,
      district: seed.district,
      address: seed.address,
    });
    await organizationsService.review(org._id.toString(), admin._id.toString(), true);
    user.organization = org._id as unknown as User['organization'];
    await user.save();

    organizerUsers[seed.key] = user;
    organizations[seed.key] = org;
    organizerIndex++;
  }

  // --- Categories ---
  console.log('Creating categories...');
  const categoryNames = [
    'Sports',
    'Concert',
    'Music',
    'Workshop',
    'Film',
    'Gaming',
    'Lifestyle',
    'School Fest',
    'Talk',
    'Tech',
    'Quiz',
    'Festival',
  ];
  await categoryModel.insertMany(categoryNames.map((name) => ({ name })));

  // --- Settings ---
  console.log('Creating default settings...');
  await settingsService.get();

  // --- Events ---
  console.log('Creating events...');
  const eventSeeds: EventSeed[] = [
    {
      organizerKey: 'merchsports',
      title: 'Goal Rush 2026',
      description: '6-a-side futsal tournament for corporate, amateur, and local teams.',
      category: 'Sports',
      venue: 'DBOX Sports Complex Indoor, Dhaka',
      startDate: '2026-09-17',
      bannerImage: '/banner1.webp',
      isFeatured: true,
      approve: true,
      ticketTypes: [
        { name: 'General', price: 500, quantity: 100 },
        { name: 'VIP Pitch-side', price: 1500, quantity: 20 },
      ],
    },
    {
      organizerKey: 'merchsports',
      title: 'CA Bangladesh Accounting Day Run 2026',
      description: 'A themed 1KM/7.5KM/15KM road run through Hatirjheel to mark Accounting Day.',
      category: 'Sports',
      venue: 'Hatirjheel Amphitheatre, Dhaka',
      startDate: '2026-11-06',
      bannerImage: '/banner3.webp',
      approve: true,
      ticketTypes: [
        { name: '1KM', price: 300, quantity: 200 },
        { name: '7.5KM', price: 500, quantity: 150 },
        { name: '15KM', price: 800, quantity: 100 },
      ],
    },
    {
      organizerKey: 'rishka',
      title: 'Carpe Diem: The Takeover',
      description: 'A night of live sets featuring Young Stunners and Hasan Raheem.',
      category: 'Concert',
      venue: 'Army Stadium, Dhaka',
      startDate: '2026-10-17',
      bannerImage: '/FeaturedEvent1.jpg',
      isFeatured: true,
      approve: true,
      ticketTypes: [
        { name: 'General', price: 2000, quantity: 150 },
        { name: 'VIP', price: 3500, quantity: 30 },
      ],
    },
    {
      organizerKey: 'rishka',
      title: 'Indie Fest: Chapter One',
      description: 'An evening of homegrown indie acts kicking off a new concert series.',
      category: 'Music',
      venue: 'Courtside, United City, Dhaka',
      startDate: '2026-11-14',
      bannerImage: '/FeaturedEvent6.png',
      isFeatured: true,
      approve: true,
      ticketTypes: [{ name: 'General', price: 1200, quantity: 200 }],
    },
    {
      organizerKey: 'rishka',
      title: "Let's Vibe: Own Your Story",
      description: 'A concert lineup of Pritom, Habib, Fuad & Friends, and more.',
      category: 'Concert',
      venue: 'Courtside, United City, Dhaka',
      startDate: '2027-01-09',
      bannerImage: '/FeaturedEvent5.png',
      approve: true,
      ticketTypes: [{ name: 'General', price: 1500, quantity: 180 }],
    },
    {
      organizerKey: 'rishka',
      title: 'The Art of Rock 5',
      description: 'A tribute show honoring Owned, with sets from Karnival, Aftermath, and more.',
      category: 'Music',
      venue: 'KIB Auditorium, Dhaka',
      startDate: '2026-08-22',
      bannerImage: '/banner4.png',
      approve: false,
      ticketTypes: [{ name: 'General', price: 800, quantity: 120 }],
    },
    {
      organizerKey: 'dhakamakers',
      title: 'Crafted by Makers Workshop Series',
      description: 'Hands-on pottery, painting, and craft workshops over four days.',
      category: 'Workshop',
      venue: 'Shala Neighbourhood Art Space, Aloki',
      startDate: '2026-11-13',
      bannerImage: '/FeaturedEvent2.jpg',
      approve: true,
      ticketTypes: [{ name: 'Workshop Pass', price: 800, quantity: 40 }],
    },
    {
      organizerKey: 'dhakamakers',
      title: 'Resistance Cinema Fest',
      description: 'Film screenings and conversations centering resistance, memory, and justice.',
      category: 'Film',
      venue: 'TSC, Dhaka University',
      startDate: '2027-06-26',
      bannerImage: '/banner2.jpeg',
      approve: true,
      ticketTypes: [{ name: 'General', price: 0, quantity: 300 }],
    },
    {
      organizerKey: 'dhakamakers',
      title: 'Anime Fest: Limited Realm 2026',
      description: 'Cosplay, screenings, and fan meetups for Dhaka\'s anime community.',
      category: 'Gaming',
      venue: 'ICCB, Dhaka',
      startDate: '2026-09-12',
      bannerImage: '/banner6.jpg',
      isFeatured: true,
      approve: true,
      ticketTypes: [
        { name: 'General', price: 600, quantity: 250 },
        { name: 'Cosplay Pass', price: 1000, quantity: 50 },
      ],
    },
    {
      organizerKey: 'dhakamakers',
      title: 'FRIENDS: Food. Fun.',
      description: 'A rooftop Friendship Day dinner with live music and unlimited drinks.',
      category: 'Lifestyle',
      venue: 'Crowne Plaza, Dhaka Gulshan',
      startDate: '2027-07-30',
      bannerImage: '/banner5.jpeg',
      approve: true,
      ticketTypes: [{ name: 'General', price: 2000, quantity: 100 }],
    },
    {
      organizerKey: 'campusevents',
      title: '4th Annual Innovative Carnival 2026',
      description: 'St. Gregory\'s annual school-wide innovation and tech carnival.',
      category: 'School Fest',
      venue: "St. Gregory's High School and College, Dhaka",
      startDate: '2026-08-21',
      bannerImage: '/event4.png',
      approve: true,
      ticketTypes: [{ name: 'Entry', price: 300, quantity: 500 }],
    },
    {
      organizerKey: 'campusevents',
      title: 'TEDx Dhanmondi: YouthQuake 2.0',
      description: 'An independently organized TEDx talk on the rise of a conscious generation.',
      category: 'Talk',
      venue: '71 Auditorium, Daffodil',
      startDate: '2026-08-08',
      bannerImage: '/event5.png',
      isFeatured: true,
      approve: true,
      ticketTypes: [{ name: 'General', price: 500, quantity: 150 }],
    },
    {
      organizerKey: 'campusevents',
      title: 'RoboFusion 1.0',
      description: 'A 5-segment robotics competition — line following, robo soccer, boat racing, and more.',
      category: 'Tech',
      venue: 'Kaliakair Hi-Tech Park, Gazipur',
      startDate: '2026-08-08',
      bannerImage: '/event6.png',
      approve: true,
      ticketTypes: [
        { name: 'General', price: 1000, quantity: 200 },
        { name: 'Team Pass', price: 3000, quantity: 40 },
      ],
    },
    {
      organizerKey: 'campusevents',
      title: '6th Gregorian Knowledge Fiesta 2026',
      description: 'An inter-school quiz competition — "Learning Today, Leading Tomorrow."',
      category: 'Quiz',
      venue: "St. Gregory's High School and College, Dhaka",
      startDate: '2026-10-04',
      bannerImage: '/event7.jpeg',
      approve: true,
      ticketTypes: [{ name: 'Entry', price: 0, quantity: 400 }],
    },
    {
      organizerKey: 'campusevents',
      title: 'PUBG Mobile x Naruto: Ninja Carnival',
      description: 'A gaming meetup celebrating the PUBG Mobile x Naruto Shippuden crossover.',
      category: 'Gaming',
      venue: 'International Convention City, Dhaka',
      startDate: '2026-09-19',
      bannerImage: '/event8.png',
      approve: false,
      ticketTypes: [{ name: 'Entry', price: 0, quantity: 500 }],
    },
    {
      organizerKey: 'campusevents',
      title: 'Project Lady Land 2026',
      description: 'A HerStory Foundation summit and workshop series for women in the community.',
      category: 'Workshop',
      venue: 'Shala Neighbourhood Art Space, Dhaka',
      startDate: '2026-11-16',
      bannerImage: '/event8.jpg',
      approve: true,
      ticketTypes: [{ name: 'Workshop Pass', price: 500, quantity: 60 }],
    },
    {
      organizerKey: 'aarong',
      title: 'Aarong Winter Wonderland',
      description: 'A month of pitha stalls, craft stands, and weekend live music.',
      category: 'Festival',
      venue: 'Aarong Tejgaon Outlet, Dhaka',
      startDate: '2026-12-05',
      bannerImage: '/FeaturedEvent3.jpeg',
      isFeatured: true,
      approve: true,
      ticketTypes: [{ name: 'Entry', price: 0, quantity: 1000 }],
    },
    {
      organizerKey: 'aarong',
      title: 'Clear Fest — FIFA 26',
      description: 'A big-screen World Cup watch party with food, football gear, and giveaways.',
      category: 'Sports',
      venue: 'Dhaka',
      startDate: '2026-11-21',
      bannerImage: '/FeaturedEvent4.jpeg',
      approve: true,
      ticketTypes: [{ name: 'Entry', price: 0, quantity: 800 }],
    },
  ];

  const eventsByTitle: Record<string, EventDocument> = {};

  for (const seed of eventSeeds) {
    const organization = organizations[seed.organizerKey];
    const dto: CreateEventDto = {
      title: seed.title,
      description: seed.description,
      category: seed.category,
      venue: seed.venue,
      startDate: seed.startDate,
      isFeatured: seed.isFeatured ?? false,
      ticketTypes: seed.ticketTypes,
    };
    const event = await eventsService.create(
      organization._id.toString(),
      dto,
    );
    event.bannerImage = seed.bannerImage;
    await event.save();

    if (seed.approve) {
      await eventsService.review(event._id.toString(), true);
    }
    eventsByTitle[seed.title] = event;
  }

  // --- Staff ---
  console.log('Creating staff...');
  const staffSeeds = [
    {
      email: 'staff1@tikeet.com',
      name: 'Imran Kabir',
      organizerKey: 'merchsports',
      eventTitles: ['Goal Rush 2026'],
    },
    {
      email: 'staff2@tikeet.com',
      name: 'Rumana Akter',
      organizerKey: 'rishka',
      eventTitles: ['Carpe Diem: The Takeover', 'Indie Fest: Chapter One'],
    },
    {
      email: 'staff3@tikeet.com',
      name: 'Kamrul Hasan',
      organizerKey: 'dhakamakers',
      eventTitles: ['Anime Fest: Limited Realm 2026'],
    },
    {
      email: 'staff4@tikeet.com',
      name: 'Sadia Islam',
      organizerKey: 'campusevents',
      eventTitles: ['TEDx Dhanmondi: YouthQuake 2.0'],
    },
  ];

  const staffUsers: Record<string, UserDocument> = {};
  for (const seed of staffSeeds) {
    const org = organizations[seed.organizerKey];
    const staff = await usersService.createStaffForOrganization({
      email: seed.email,
      password: SEED_PASSWORD,
      name: seed.name,
      organization: org._id.toString(),
      eventIds: seed.eventTitles.map((t) => eventsByTitle[t]._id.toString()),
    });
    staffUsers[seed.email] = staff;
  }

  // --- Customers ---
  console.log('Creating customers...');
  const customerNames = [
    'Arif Chowdhury',
    'Farzana Rahman',
    'Shakil Ahmed',
    'Nabila Sultana',
    'Mehedi Hasan',
  ];
  const customers: UserDocument[] = [];
  for (let i = 0; i < customerNames.length; i++) {
    const customer = await usersService.create({
      email: `customer${i + 1}@tikeet.com`,
      password: SEED_PASSWORD,
      name: customerNames[i],
      role: UserRole.CUSTOMER,
    });
    customers.push(customer);
  }

  // --- Orders + Tickets ---
  console.log('Creating orders & tickets...');

  async function placeOrder(
    customer: UserDocument,
    eventTitle: string,
    ticketTypeName: string,
    quantity: number,
    trxId: string,
  ) {
    const event = eventsByTitle[eventTitle];
    const ticketType = event.ticketTypes.find(
      (t) => t.name === ticketTypeName,
    )!;
    return ordersService.create(customer._id.toString(), {
      eventId: event._id.toString(),
      ticketTypeId: ticketType._id!.toString(),
      quantity,
      trxId,
    });
  }

  // Verified + checked in
  const order1 = await placeOrder(
    customers[0],
    'Goal Rush 2026',
    'General',
    2,
    'TRX100001',
  );
  const order1Result = await ordersService.verify(order1._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);
  for (const ticket of order1Result.tickets) {
    await checkinsService.scan(
      ticket.event.toString(),
      ticket.ticketCode,
      ticket.signedToken,
      staffUsers['staff1@tikeet.com']._id.toString(),
    );
  }

  const order2 = await placeOrder(
    customers[1],
    'Carpe Diem: The Takeover',
    'VIP',
    1,
    'TRX100002',
  );
  const order2Result = await ordersService.verify(order2._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);
  await checkinsService.scan(
    order2Result.tickets[0].event.toString(),
    order2Result.tickets[0].ticketCode,
    order2Result.tickets[0].signedToken,
    staffUsers['staff2@tikeet.com']._id.toString(),
  );

  const order3 = await placeOrder(
    customers[2],
    'Anime Fest: Limited Realm 2026',
    'General',
    3,
    'TRX100003',
  );
  const order3Result = await ordersService.verify(order3._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);
  await checkinsService.scan(
    order3Result.tickets[0].event.toString(),
    order3Result.tickets[0].ticketCode,
    order3Result.tickets[0].signedToken,
    staffUsers['staff3@tikeet.com']._id.toString(),
  );

  const order4 = await placeOrder(
    customers[3],
    'TEDx Dhanmondi: YouthQuake 2.0',
    'General',
    1,
    'TRX100004',
  );
  const order4Result = await ordersService.verify(order4._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);
  await checkinsService.scan(
    order4Result.tickets[0].event.toString(),
    order4Result.tickets[0].ticketCode,
    order4Result.tickets[0].signedToken,
    staffUsers['staff4@tikeet.com']._id.toString(),
  );

  // Verified, not checked in
  const order5 = await placeOrder(
    customers[4],
    'RoboFusion 1.0',
    'General',
    2,
    'TRX100005',
  );
  await ordersService.verify(order5._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);

  const order6 = await placeOrder(
    customers[0],
    'Indie Fest: Chapter One',
    'General',
    1,
    'TRX100006',
  );
  await ordersService.verify(order6._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);

  const order7 = await placeOrder(
    customers[1],
    'CA Bangladesh Accounting Day Run 2026',
    '7.5KM',
    1,
    'TRX100007',
  );
  await ordersService.verify(order7._id.toString(), admin._id.toString(), true, undefined, UserRole.ADMIN);

  // Pending payment
  await placeOrder(
    customers[2],
    'FRIENDS: Food. Fun.',
    'General',
    1,
    'TRX100008',
  );
  await placeOrder(
    customers[3],
    'Crafted by Makers Workshop Series',
    'Workshop Pass',
    2,
    'TRX100009',
  );

  // Rejected
  const order10 = await placeOrder(
    customers[4],
    'Aarong Winter Wonderland',
    'Entry',
    1,
    'TRX100010',
  );
  await ordersService.verify(
    order10._id.toString(),
    admin._id.toString(),
    false,
    'TrxID could not be verified with bKash records',
    UserRole.ADMIN,
  );

  // --- Audit log ---
  // Seeding calls services directly (not through the HTTP controllers,
  // which is where logAction() is actually wired in), so we backfill a
  // few entries here reflecting the approvals/rejections above — otherwise
  // the audit log page would look empty on first view after a fresh seed.
  console.log('Creating audit log entries...');
  const auditEntries: {
    actor: string;
    action: string;
    targetType: string;
    targetId: string;
    notes?: string;
  }[] = [];
  for (const org of Object.values(organizations)) {
    auditEntries.push({
      actor: admin._id.toString(),
      action: 'organization_approved',
      targetType: 'Organization',
      targetId: org._id.toString(),
    });
  }
  for (const seed of eventSeeds) {
    const event = eventsByTitle[seed.title];
    auditEntries.push({
      actor: admin._id.toString(),
      action: seed.approve ? 'event_approved' : 'event_rejected',
      targetType: 'Event',
      targetId: event._id.toString(),
    });
  }
  const orderOutcomes: { order: OrderDocument; approve: boolean }[] = [
    { order: order1, approve: true },
    { order: order2, approve: true },
    { order: order3, approve: true },
    { order: order4, approve: true },
    { order: order5, approve: true },
    { order: order6, approve: true },
    { order: order7, approve: true },
    { order: order10, approve: false },
  ];
  for (const { order, approve } of orderOutcomes) {
    auditEntries.push({
      actor: admin._id.toString(),
      action: approve ? 'order_verified' : 'order_rejected',
      targetType: 'Order',
      targetId: order._id.toString(),
    });
  }
  await auditLogModel.insertMany(auditEntries);

  // --- Payouts ---
  // 'rishka' has verified revenue from order2 (VIP, ৳3500) and order6
  // (General, ৳1200) — record a partial payout so the Payout History page
  // has real "already paid" data to show against the computed balance.
  console.log('Creating a sample payout...');
  await payoutsService.createPayout(
    organizations['rishka']._id.toString(),
    2000,
    'Partial payout for October verified sales',
    admin._id.toString(),
  );

  // --- FAQs ---
  console.log('Creating FAQs...');
  const faqs = [
    {
      question: 'How do I become an organizer on Tikeet?',
      answer:
        'Register an organizer account from the "Become an Organizer" page and submit your organization details along with verification documents. Once an admin or moderator reviews and approves your submission, you can start creating events.',
    },
    {
      question: 'How does ticket verification work after I pay?',
      answer:
        'Tikeet uses bKash manual payments for now. After checkout, submit your bKash Transaction ID (TrxID). The organizer or an admin verifies the transaction against their bKash statement, and once confirmed, your tickets (with QR codes) are issued to your account and email.',
    },
    {
      question: 'What is the refund and cancellation policy?',
      answer:
        'Refund policies are set per event by the organizer and shown on the event page. If an event is cancelled by the organizer, all verified ticket holders are eligible for a full refund processed back to the original bKash number within 5–7 business days.',
    },
    {
      question: 'What payment methods do you accept?',
      answer:
        'Currently Tikeet supports bKash manual payments — you send payment to the organizer\'s merchant number and submit your TrxID for verification. Automated payment gateways (Nagad, SSLCommerz, cards) are planned for a future release.',
    },
    {
      question: 'How does QR check-in work at the venue?',
      answer:
        'Each ticket has a unique, cryptographically signed QR code. Venue staff scan it using the web-based scanner on their phone browser — no app download required. The system instantly confirms validity, flags already-used tickets, and logs every scan for the organizer\'s records.',
    },
    {
      question: 'How do I contact support?',
      answer:
        'Reach us any time via the Contact Us page, or email hello@tikeet.com. For urgent event-day issues, organizers can also call the support number listed in their dashboard.',
    },
    {
      question:
        'How long does it take for an event submission to be reviewed?',
      answer:
        'Our moderation team typically reviews new organizer verifications and event submissions within 2–3 business days. You\'ll receive an email with the decision, and a reason if any changes are requested.',
    },
    {
      question: 'How do venue staff get scanner access?',
      answer:
        'Organizers assign staff accounts to specific events from their dashboard. Staff then log in at the staff portal, where they can access the QR scanner and manual check-in tool only for the events assigned to them.',
    },
  ];
  await faqModel.insertMany(
    faqs.map((f, i) => ({ ...f, order: i + 1 })),
  );

  console.log('\nSeed complete.');
  console.log('--------------------------------------------------');
  console.log(`Seed password for every account: ${SEED_PASSWORD}`);
  console.log('Admin:      admin@tikeet.com');
  console.log('Moderator:  moderator@tikeet.com');
  console.log(
    'Organizers: organizer1@tikeet.com .. organizer5@tikeet.com',
  );
  console.log('Staff:      staff1@tikeet.com .. staff4@tikeet.com');
  console.log('Customers:  customer1@tikeet.com .. customer5@tikeet.com');
  console.log('--------------------------------------------------');
  console.log(`Events seeded: ${eventSeeds.length}`);
  console.log('Orders seeded: 10 (4 checked-in, 3 verified, 2 pending, 1 rejected)');
  console.log('FAQs seeded: 8');
  console.log(`Categories seeded: ${categoryNames.length}`);
  console.log('Sample payout seeded for Rishka Connects (organizer2)');

  await app.close();
}

bootstrap().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
