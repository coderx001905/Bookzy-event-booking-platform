# Event Ticket Booking System

A full-stack event ticketing platform where customers browse events, hold seats temporarily, pay via Stripe Checkout (test mode), and receive verifiable QR tickets, while organizers manage venues, events, bookings, and ticket verification.

## Core Scope

- **Customer features:**
  - Browse, search, and filter upcoming events
  - View venue seat map and real-time seat availability
  - Place temporary, expiring seat holds (`AVAILABLE` → `HELD` → `BOOKED`)
  - Pay via Stripe Checkout (test mode) with server-side webhook confirmation
  - Receive confirmation emails and verifiable QR tickets
- **Organizer features:**
  - Manage organizations, venues, sections, seats, and events
  - View event bookings, attendance, and revenue
  - Scan/verify QR tickets (single-use enforcement)

## Tech Stack

- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Database & ORM:** PostgreSQL + Prisma
- **Auth:** Auth.js (or Clerk) with role-based access control (`CUSTOMER` / `ORGANIZER`)
- **Payments:** Stripe Checkout (test mode) + signed webhooks
- **Email:** Resend
- **Testing:** Vitest + React Testing Library + Playwright

## Architecture & Engineering Rules

- **A seat hold is not a paid booking:** Seat and booking states are modeled explicitly (`AVAILABLE`, `HELD`, `BOOKED`; `PENDING`, `CONFIRMED`, `EXPIRED`, `CANCELLED`).
- **Concurrency safety:** Seat holds and bookings use PostgreSQL transactions and row-level/conditional locking so two concurrent requests cannot book the same seat.
- **Webhook-driven payments:** Browser redirects never mark a booking paid. Only verified, idempotent Stripe webhooks transition a booking to `CONFIRMED` and issue tickets.
- **Schema diagram:** See [docs/erd.md](./docs/erd.md).

## Local Development Setup

### Prerequisites
- Node.js 20+
- Docker Desktop (for local PostgreSQL)

### 1. Environment variables
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```

### 2. Start PostgreSQL
```powershell
docker compose up -d
```

### 3. Install dependencies & run migrations
```powershell
npm install
npx prisma migrate dev
```

### 4. Start the development server
```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
