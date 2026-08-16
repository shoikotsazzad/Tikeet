# Tikeet

Online event ticketing & event management platform (Next.js frontend + NestJS backend + MongoDB).

## Requirements

- Node.js 20+
- A MongoDB connection string with **replica set** enabled (multi-document transactions are used for ticket purchases). A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster already runs as a replica set — no extra setup needed there.

## Setup

1. Clone the repo and install dependencies:
   ```bash
   git clone <repo-url>
   cd Tikeet
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. Create your env files from the provided examples:
   ```bash
   cp .env.example .env               # root — used by the backend
   cp frontend/.env.example frontend/.env.local
   ```

3. Fill in `.env` (root) with your own values:
   - `MONGODB_URI` — your MongoDB connection string
   - `JWT_SECRET` and `TICKET_SIGNING_SECRET` — two separate long random strings (e.g. `openssl rand -hex 48`)
   - Leave `SMTP_HOST` / `RESEND_API_KEY` blank — email sending isn't wired up yet

   `frontend/.env.local` can be left as-is for local development.

4. Seed the database with sample data (categories, events, users, etc.):
   ```bash
   cd backend && npm run seed
   ```

5. Run both apps (in separate terminals):
   ```bash
   cd backend && npm run start:dev    # http://localhost:4000
   cd frontend && npm run dev         # http://localhost:3000
   ```

Open [http://localhost:3000](http://localhost:3000).

## Login accounts (after seeding)

All seeded accounts share the password `Tikeet@12345`:

| Role | Email |
|---|---|
| Admin | admin@tikeet.com |
| Moderator | moderator@tikeet.com |
| Organizer | organizer1@tikeet.com (also organizer2, organizer3, …) |
| Staff | staff1@tikeet.com (also staff2, staff3, staff4) |
| Customer | customer1@tikeet.com (also customer2, …) |
