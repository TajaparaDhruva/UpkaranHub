# UpkaranHub – Equipment & Resource Booking System

UpkaranHub is a full-stack campus equipment and resource booking application built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase (PostgreSQL).

## Architecture

The application runs as a unified Next.js App Router project inside `frontend/`:

- **Frontend (`src/app/`, `src/components/`, `src/context/`)**: Student and Manager portals with cookie-based session restoration via `/api/auth/me`.
- **API Route Handlers (`src/app/api/`)**: RESTful endpoints using Next.js App Router Route Handlers.
- **Database (`supabase/schema.sql`, `src/lib/supabase.ts`)**: Supabase PostgreSQL tables (`users`, `resources`, `bookings`) accessed server-side using `@supabase/supabase-js`.
- **Services (`src/services/`)**: Business logic for resource management and booking validation, conflict detection, and status transitions.
- **Validation (`src/validators/`)**: Request schema validation with Zod.
- **Authentication & Authorization (`src/lib/auth.ts`)**: `bcryptjs` password hashing, JWT tokens stored in HTTP-only cookies, and server-side role guards (`student` | `manager`).

## Setup Instructions

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run the schema in `frontend/supabase/schema.sql`.
3. Navigate to the `frontend` directory and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
4. Copy `.env.example` to `.env.local` and fill in your Supabase credentials (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from **Project Settings → API**) and `JWT_SECRET`:
   ```bash
   cp .env.example .env.local
   ```
5. Seed default equipment (optional):
   ```bash
   npm run seed
   ```
6. Start the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

See `frontend/.env.example`:

- `SUPABASE_URL` — Supabase project URL (required; `NEXT_PUBLIC_SUPABASE_URL` is also supported as a fallback).
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase `service_role` key used strictly on the server (required).
- `JWT_SECRET` — Secret key for signing JWT session cookies (required).
- `APP_URL` — Base URL of the application, used to build password reset links (e.g. `http://localhost:3000` or your Vercel URL).
- `EMAIL_PROVIDER_API_KEY` — Resend API key for sending password reset emails (optional; password reset email delivery returns HTTP 503 if unconfigured).
- `EMAIL_FROM` — Sender email address used by the email provider (optional).

## API Endpoints

### Health
- `GET /api/health` — Check API and Supabase database connection status.

### Authentication
- `POST /api/auth/register` — Register a student or manager account.
- `POST /api/auth/login` — Sign in and set HTTP-only JWT cookie.
- `POST /api/auth/logout` — Clear the authentication cookie.
- `GET /api/auth/me` — Get the currently authenticated user.
- `POST /api/auth/forgot-password` — Generate a hashed reset token and send reset email (when email provider is configured).
- `POST /api/auth/reset-password` — Validate reset token and update password.

### User Profile
- `GET /api/users/profile` — Get the authenticated user's profile.
- `PATCH /api/users/profile` — Update `name`, `phone`, and `department` (`role` cannot be changed).

### Resources (Equipment)
- `GET /api/resources` — List resources with optional `search`, `category`, and `available` query parameters.
- `POST /api/resources` — Create new equipment (manager only).
- `GET /api/resources/[id]` — Get single equipment details.
- `PATCH /api/resources/[id]` — Update equipment details or availability (manager only).
- `DELETE /api/resources/[id]` — Delete equipment if it has no active bookings (manager only).

### Bookings
- `GET /api/bookings` — List bookings (students see their own; managers see all), with optional `status` and `search` filters.
- `POST /api/bookings` — Submit a booking request (student only; validates dates, availability, and overlaps).
- `GET /api/bookings/[id]` — View single booking details (owner student or manager).
- `PATCH /api/bookings/[id]` — Update booking status (student can cancel eligible bookings; manager can approve, reject, or mark approved bookings as completed).

## Commands

Run inside `frontend/`:

- `npm run dev` — Start development server
- `npm run build` — Create production build
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript type checks
- `npm run seed` — Seed initial equipment data into Supabase
