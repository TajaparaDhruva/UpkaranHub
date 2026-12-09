# UpkaranHub Frontend & Backend

Full-stack Next.js App Router application for **UpkaranHub – Equipment & Resource Booking System**.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and fill in your MongoDB URI and JWT secret.

3. (Optional) Seed default equipment items into MongoDB:
   ```bash
   MONGODB_URI="your_mongodb_uri" npm run seed
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Backend Structure (`src/`)

- `src/app/api/` — Next.js App Router API Route Handlers (`auth/*`, `users/profile`, `resources/*`, `bookings/*`, `health`)
- `src/lib/` — MongoDB connection (`mongodb.ts`), JWT/cookie auth helpers (`auth.ts`), API responses (`api-response.ts`), Zod/ObjectId validation (`validation.ts`), and email delivery (`email.ts`)
- `src/models/` — Mongoose models (`User.ts`, `Resource.ts`, `Booking.ts`)
- `src/services/` — Resource and booking business logic (`resource.service.ts`, `booking.service.ts`)
- `src/validators/` — Zod schemas (`auth.ts`, `profile.ts`, `resource.ts`, `booking.ts`)
- `src/types/` — Shared TypeScript types (`auth.ts`, `resource.ts`, `booking.ts`)

## Environment Variables

See `.env.example` for all required and optional variables:
- `MONGODB_URI`
- `JWT_SECRET`
- `APP_URL`
- `EMAIL_PROVIDER_API_KEY` (optional, for password reset emails)
- `EMAIL_FROM` (optional)

## Scripts

- `npm run dev` — Start Next.js dev server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run seed` — Seed sample equipment into MongoDB
