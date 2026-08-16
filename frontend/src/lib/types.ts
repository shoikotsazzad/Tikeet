export type UserRole = "customer" | "organizer" | "staff" | "moderator" | "admin";

export interface CurrentUser {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  organization?: string;
  isActive: boolean;
  assignedEvents?: { _id: string; title: string; venue: string }[];
}

export function dashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "organizer":
      return "/organizer/dashboard";
    case "staff":
      return "/staff";
    case "moderator":
      return "/moderator";
    case "admin":
      return "/admin";
    default:
      return "/account";
  }
}

export interface TicketType {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  sold: number;
}

export interface EventOrganization {
  _id: string;
  name: string;
}

export interface Organization {
  _id: string;
  name: string;
  description?: string;
  status: "pending_verification" | "verified" | "rejected" | "suspended";
  ownerUser: { _id: string; name: string; email: string };
  nidNumber: string;
  tradeLicenseNumber?: string;
  organizationType: string;
  division: string;
  district: string;
  address: string;
  websiteOrFacebook?: string;
  verificationDocuments: string[];
  rejectionReason?: string;
}

export interface Category {
  _id: string;
  name: string;
  description?: string;
}

export interface OrganizationStats {
  totalRevenue: number;
  ticketsSold: number;
  orderCount: number;
  revenueByDay: { date: string; revenue: number }[];
}

export interface Payout {
  _id: string;
  organization: string | { _id: string; name: string; status: string };
  amount: number;
  note?: string;
  paidBy: { _id: string; name: string };
  createdAt: string;
}

export interface PayoutBalance {
  totalRevenue: number;
  commissionRatePercent: number;
  commission: number;
  netEarned: number;
  alreadyPaid: number;
  outstandingBalance: number;
}

export interface OrganizationPayoutBalance extends PayoutBalance {
  organization: { _id: string; name: string; status: string };
}

export interface EmailTemplate {
  key: string;
  subject: string;
  body: string;
}

export interface Settings {
  commissionRatePercent: number;
  emailTemplates: EmailTemplate[];
}

export interface EventSummary {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  category: string;
  bannerImage?: string;
  venue: string;
  startDate: string;
  endDate?: string;
  isFeatured: boolean;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  ticketTypes: TicketType[];
  organization: EventOrganization | string;
}

export interface OrderSummary {
  _id: string;
  event: { _id: string; title: string; bannerImage?: string; startDate: string; slug?: string };
  ticketTypeName: string;
  quantity: number;
  totalPrice: number;
  status: "pending_payment" | "verified" | "rejected";
  trxId: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface TicketSummary {
  _id: string;
  ticketCode: string;
  status: "valid" | "checked_in" | "void";
  attendeeName?: string;
  checkedInAt?: string;
  event: { _id: string; title: string; bannerImage?: string; startDate: string; venue: string };
}

export interface Faq {
  _id: string;
  question: string;
  answer: string;
  order: number;
}
