# Tikeet — Project Context for Claude Code

## Project Overview

**Tikeet** is a modern online event ticketing and event management SaaS platform for Bangladesh. It allows organizers to register, get verified, create and manage events, and sell tickets with QR-code-based entry. Customers discover events, purchase tickets, and check in at venues using QR codes scanned by venue staff through a web-based scanner (no native app).

The platform is built as a scalable MVP — full ticketing workflow first, architected so advanced features (payment gateways, mobile apps, seat reservation, etc.) can be added later without rework.

---

## Tech Stack

**Frontend**
- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- shadcn/ui
- Embla Carousel or Swiper.js (for hero/upcoming/featured event carousels)
- html5-qrcode (for staff web-based QR scanning)

**Backend**
- NestJS + TypeScript
- MongoDB (Atlas, replica set enabled — required for multi-document transactions)
- Mongoose (via `@nestjs/mongoose`)
- JWT authentication
- `qrcode` npm package (QR image generation)
- `nanoid` (unique ticket code generation)
- HMAC (Node `crypto`) for signed QR ticket tokens
- SMTP or Resend (email notifications)

**File Storage**
- Local storage for development, structured for easy migration to cloud storage (S3-compatible) later

---

## Folder Structure (Monorepo)

```
tikeet/
├── frontend/          → Next.js app
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx              → Home
│   │   │   ├── events/
│   │   │   ├── activities/
│   │   │   ├── about/
│   │   │   └── contact/
│   │   ├── organizer/                → organizer landing, register, dashboard
│   │   ├── staff/                    → staff scanner portal
│   │   ├── admin/                    → admin dashboard
│   │   └── (auth)/                   → login/register
│   ├── components/
│   │   ├── ui/                       → shadcn components
│   │   ├── EventCard.tsx
│   │   ├── HeroCarousel.tsx
│   │   ├── FAQAccordion.tsx
│   │   └── Navbar.tsx / Footer.tsx
│   └── lib/
├── backend/            → NestJS app
│   └── src/
│       ├── modules/
│       │   ├── auth/
│       │   ├── users/
│       │   ├── organizations/
│       │   ├── events/
│       │   ├── tickets/
│       │   ├── orders/
│       │   ├── checkins/
│       │   ├── coupons/
│       │   └── admin/
│       └── common/                   → guards, decorators, interceptors
├── CLAUDE.md
└── README.md
```

---

## Environment Variables (`.env` — never commit, never share in chat)

```
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=7d
TICKET_SIGNING_SECRET=
SMTP_HOST= / RESEND_API_KEY=
```

`.env` must be in `.gitignore` from the very first commit.

---

## User Roles & Permissions

### 1. Customer
- Register/login, browse & search events, view event details
- Purchase tickets (bKash manual payment flow for MVP)
- Receive QR code ticket after payment verification
- Download digital ticket (PDF), view purchase history
- Manage own profile, apply coupons/discount codes
- Receive email notifications

### 2. Organizer
- Register organizer account, create organization profile
- **Must submit verification documents** — this is required, not optional, before any event can go live
- Create, edit, and submit events for approval
- Upload event banners and details
- Create multiple ticket types (price, quantity, sales window)
- View own ticket sales, revenue, analytics, attendees, payout history
- Assign and manage Staff accounts under their own organization
- Cannot self-approve events or verification — must go through Moderator/Admin review
- Cannot see other organizers' data

### 3. Staff
- Assigned by an Organizer, scoped to specific event(s)
- Log in securely to a **web-based scanner** (no native app — works via browser camera)
- Scan QR tickets, verify validity, manual check-in fallback
- Detect duplicate/already-checked-in tickets
- View check-in history for their assigned event(s) only
- No access to sales, revenue, or event editing

### 4. Moderator
- Review and approve/reject organizer verification submissions
- Review and approve/reject event submissions
- Leave rejection reasons/notes visible to the organizer
- View check-in/audit history (read-only)
- No access to platform settings, payments/payouts, commission config, or user/role management
- Typically operates from a restricted view of the admin dashboard

### 5. Admin
- Full platform control — everything a Moderator can do, plus:
- Manage users, organizers, and moderators (create/suspend/remove)
- Manage event categories and homepage banners
- Manage payments and payouts, configure platform commission
- View platform-wide analytics and full audit logs
- Manage platform settings and email notification templates
- Only role that can create other Admin/Moderator accounts

**Role hierarchy:**
```
Admin → Moderator → Organizer → Staff        (review/management chain)
Customer                                      (independent, not part of review chain)
```

---

## Core Workflows

### Organizer Verification & Event Approval
1. Organizer registers → creates organization profile → uploads verification documents
2. Organization status: `pending_verification`
3. Admin/Moderator reviews documents → approves or rejects
4. Once verified, organizer can create events
5. Organizer submits event → status: `pending`
6. Admin/Moderator reviews → approves or rejects (with reason if rejected)
7. Approved events become publicly visible; ticket sales open

### Customer Purchase Flow
1. Browse events → view event detail → select ticket type + quantity
2. Checkout: customer selects **bKash Manual Payment**, sees merchant number, submits Transaction ID (TrxID)
3. Order created with status `pending_payment`
4. Organizer/Admin manually verifies the TrxID
5. On verification, order status → `verified`, backend generates one ticket document per ticket purchased, each with a unique signed `ticketCode` and QR image
6. Customer receives tickets via account "My Tickets" page + email (QR + downloadable PDF)

Architecture must allow bKash/Nagad/SSLCommerz/Stripe to be plugged in later without restructuring the order/payment flow.

### QR Ticket Generation & Security
- Each ticket gets a unique code generated with `nanoid`
- The QR does **not** encode the raw ticket code alone — it encodes a signed token: `ticketCode` + HMAC signature generated using `TICKET_SIGNING_SECRET`
- This prevents forged/guessed QR codes from passing verification
- QR image generated via the `qrcode` npm package, either stored or generated on-the-fly on request

### Staff Web-Based Scanning
- No native app — browser camera access via `getUserMedia`, decoded using `html5-qrcode`
- Scan flow: decode QR → extract & verify signed token client-side format → send to `POST /tickets/verify`
- Backend re-verifies HMAC signature, checks ticket status:
  - Valid & unused → mark `checked_in`, return success + attendee name
  - Already checked in → return warning + original check-in time
  - Invalid/forged/wrong event → return error
- Every scan attempt (success or failure) logged to `checkIns` collection for audit trail
- Manual ticket-code entry field included as a fallback for damaged QR/camera issues
- Requires HTTPS in production (camera access is blocked on non-secure origins)

---

## Database (MongoDB — Mongoose)

Collections:
- `users` — all roles, distinguished by a `role` field (customer, organizer, staff, moderator, admin)
- `organizations` — organizer profiles, verification documents, verification status, reviewedBy
- `events` — embeds `ticketTypes` as a subdocument array; status field for approval workflow
- `orders` — references user + event, embeds purchase snapshot (price at time of purchase), payment status, TrxID
- `tickets` — one document per individual ticket, unique `ticketCode`, signed QR payload, `status`, `checkedInAt`, `checkedInBy`
- `checkIns` — append-only scan log (including failed/duplicate attempts)
- `coupons` — discount codes, scoped to organization or event
- `auditLogs` — admin/moderator actions

Use atomic `findOneAndUpdate` with quantity guards for ticket inventory decrement; wrap full purchase (order + tickets + inventory) in a MongoDB multi-document transaction to guarantee consistency under concurrent checkouts.

---

## Frontend Site Structure

### Navbar
```
[Logo]   Home   Events   Activities   About Us   Contact Us      [Become an Organizer]   [Login/Signup]
```
Each nav item routes to its own separate page — not homepage sections. "Become an Organizer" is visually distinct and routes to `/organizer`.

### Homepage (`/`) — sections top to bottom
1. **Hero** — auto-swiping (left) carousel of recent/featured event banners, manual prev/next arrows on both sides, pauses on hover
2. **Upcoming Events** — horizontal card carousel, sorted by soonest date, "View All" → `/events`
3. **Featured Events** — card carousel, pulls events flagged `isFeatured`
4. **FAQ** — modern accordion, click question to expand/collapse answer
5. **Footer** — modern multi-column: about, quick links, for-organizers links, contact info, socials, copyright

### `/organizer` Landing Page
- Pitch/CTA for becoming an organizer
- **Rules & How It Works section:**
  1. Submission & review process (nothing goes live automatically — every event/organizer verification goes through Admin/Moderator review)
  2. What gets reviewed (legitimacy, banner/content quality, pricing clarity, verification docs)
  3. Direct contact option for questions or large-scale events → links to `/contact`
  4. Timeline expectation (e.g., "reviews typically completed within X business days")
- CTA to register or, if already an organizer, go to dashboard

---

## Design & Visual Direction

The frontend must feel **modern, polished, and beautiful** — not a generic template:
- Distinctive typography pairing (not default system fonts)
- Thoughtful color palette with a clear brand identity, not default shadcn slate/gray everywhere
- Generous whitespace, clear visual hierarchy, smooth micro-interactions (hover states, carousel transitions, accordion expand/collapse)
- Consistent card design system reused across Hero/Upcoming/Featured/Events page
- Mobile-first responsive design — staff will primarily use the scanner on phones, customers will browse heavily on mobile
- Loading states and skeleton loaders for async content (event lists, dashboard data)

---

## Security Notes

- `JWT_SECRET` and `TICKET_SIGNING_SECRET` must be separate, long, random values — never reused for multiple purposes
- All secrets live only in `.env`, which is git-ignored from the first commit
- Passwords hashed (bcrypt/argon2) — never stored in plain text
- Role-based route guards on both frontend (route protection) and backend (NestJS guards) — never trust role checks done only client-side
- Ticket verification always re-checks the HMAC signature server-side, never trusts client-decoded data alone

---

## MVP Exclusions (architect for, but do not build now)

Mobile apps, photography/video marketplace, livestreaming, vendor/sponsor/volunteer management, corporate accounts, public API, webhooks, AI features, white-label platform, seat reservation, affiliate marketing, loyalty program, referral system, SMS/push/in-app notifications.

---

## Development Approach

Build in this order, explaining design tradeoffs at each step rather than jumping straight to code:
1. Database schema (Mongoose models for all collections above)
2. Backend module scaffolding (NestJS: auth, users, organizations, events, tickets, orders, checkins)
3. Auth + role guards
4. Core organizer flow (register → verify → create event → submit)
5. Admin/Moderator review dashboards
6. Customer browse + checkout flow
7. QR generation + signed token system
8. Staff web scanner
9. Frontend public pages (Home, Events, Activities, About, Contact) with modern design system
10. Testing, then deployment planning