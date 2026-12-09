# UpkaranHub Frontend & Backend

Full-stack Next.js App Router application for **UpkaranHub – Equipment & Resource Booking System**, backed by **Supabase (PostgreSQL)**.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run `supabase/schema.sql` in your Supabase project's **SQL Editor** to create the `users`, `resources`, and `bookings` tables.

3. Create `.env.local` from `.env.example` and fill in `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `JWT_SECRET`.

4. (Optional) Seed default equipment items into Supabase:
   ```bash
   npm run seed
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Backend Structure (`src/`)

- `src/app/api/` — Next.js App Router API Route Handlers (`auth/*`, `users/profile`, `resources/*`, `bookings/*`, `health`)
- `src/lib/` — Supabase admin client (`supabase.ts`), JWT/cookie auth helpers (`auth.ts`), API responses (`api-response.ts`), Zod/UUID validation (`validation.ts`), and email delivery (`email.ts`)
- `src/services/` — Resource and booking business logic (`resource.service.ts`, `booking.service.ts`)
- `src/validators/` — Zod schemas (`auth.ts`, `profile.ts`, `resource.ts`, `booking.ts`)
- `src/types/` — Shared TypeScript types (`auth.ts`, `resource.ts`, `booking.ts`, `database.ts`)
- `supabase/schema.sql` — PostgreSQL schema for Supabase

## Environment Variables

See `.env.example` for all required and optional variables:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `APP_URL`
- `EMAIL_PROVIDER_API_KEY` (optional, for password reset emails)
- `EMAIL_FROM` (optional)

## Scripts

- `npm run dev` — Start Next.js dev server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run seed` — Seed sample equipment into Supabase
