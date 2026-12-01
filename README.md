# Mundie.app

Mundie — brand scaffold with Next.js (App Router, TypeScript, Tailwind).

## Install

```bash
npm install
```

## Run (dev)

```bash
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

## Lint

```bash
npm run lint
```

## Test

```bash
npm test
```

## Database

This app uses [Prisma](https://www.prisma.io) (v7) with PostgreSQL on Railway.

### Get `DATABASE_URL`

Open the Railway dashboard, select your PostgreSQL service, go to **Connect**, and copy the connection string (`DATABASE_URL`). Read it from `DATABASE_URL` only — never print or commit it.

### Setup

1. Copy `.env.example` to `.env` (gitignored — never commit secrets).
2. Set `DATABASE_URL` from Railway. `AUTH_SECRET` is required to sign session cookies; `REGISTRATION_OPEN` defaults to `true`.
3. Install dependencies and generate the Prisma Client:

```bash
npm install
npm run db:generate
```

4. Apply the schema change that adds the password hash column to `users`:

```bash
npx prisma migrate dev --name add_password_hash
```

5. (Optional) Create the first admin user:

```bash
npm run user:create-admin
```

### Commands

```bash
# Apply migrations:
npx prisma migrate dev
# (shortcut: npm run db:migrate)

# Create the first admin or promote an existing user to admin (prompts for email and password, never as arguments):
npm run user:create-admin

# Reset a user's password (prompts for email and password):
npm run user:set-password

# Open Prisma Studio
npm run db:studio

# Regenerate Prisma Client after schema changes
npm run db:generate
```

The `prisma/seed.ts` script is left in place but is no longer needed: the `allowed_emails` table is unused, and nobody becomes admin by registering.

## Authentication

Anyone can register at `/register` with an email and password, unless `REGISTRATION_OPEN` is set to `"false"`. New accounts are signed in automatically and sent to onboarding.

- `AUTH_SECRET` — required in production; signs session cookies. Generate with `openssl rand -base64 32`.
- `AUTH_URL` — public URL of the app, used in auth callbacks (e.g. `http://localhost:3000`).
- `REGISTRATION_OPEN` — set to `"false"` to close sign-ups. Any other value (or unset) keeps registration open.

Admins:

- `npm run user:create-admin` — prompts for an email and a password using hidden input (never as command-line arguments), validates both, hashes the password with bcrypt, and creates the user as an admin or promotes an existing user to admin.
- `npm run user:set-password` — prompts for an email and a password, requires the user to exist, and only updates their password hash.

Passwords are stored only as bcrypt hashes (cost 12). Email verification and password reset by email are not built yet.

Flow:

1. The user registers at `/register` and is signed in automatically.
2. `/home` redirects to `/onboarding` until onboarding is complete.
3. Suspended users (`is_active = false`) cannot sign in, and existing sessions stop working on the next request.

## Tech

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- ESLint
- Nunito (Google font, via next/font)
- [Auth.js v5](https://authjs.dev) (next-auth@beta) with the Credentials provider and JWT sessions
- Prisma (v7) with PostgreSQL

## Image storage

Profile photos are stored in a private S3-compatible bucket (e.g. Cloudflare R2) and served only through the app's `/api/images` route — the bucket is never exposed publicly, and no credentials or signed URLs reach the client.

### Environment variables

Set these in `.env` (gitignored — never commit secrets):

- `STORAGE_ENDPOINT` — S3-compatible endpoint, e.g. `https://<account>.r2.cloudflarestorage.com`
- `STORAGE_BUCKET` — bucket name used for avatar storage
- `STORAGE_REGION` — region passed to the S3 client; defaults to `auto` (omit to use the default)
- `STORAGE_ACCESS_KEY` — access key for the storage bucket
- `STORAGE_SECRET_KEY` — secret key for the storage bucket
- `STORAGE_FORCE_PATH_STYLE` — set to `true` for providers that require path-style URLs; defaults to `false`

### Verify storage

```bash
npm run storage:check
```

This uploads a tiny test object to the bucket, reads it back, deletes it, and prints `OK` or a clear error. No credentials are printed.
