# Dynamic Portfolio CMS

A production-oriented Next.js personal portfolio and single-owner Supabase CMS. Public portfolio content is database-driven and private administrative operations are server-authorized and protected by Row Level Security.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL, Authentication, and Storage
- Vercel

## Features

- Public `/`, `/projects`, and `/projects/[slug]` routes
- Dynamic profile, projects, categories, technologies, skills, education, experience, certifications, social links, media, settings, and section visibility
- Published-only public project visibility
- Administrator-only previews and CRUD operations
- Contact form with server-side validation and persistent database rate limiting
- RLS, storage policies, sitemap, robots, and SEO metadata
- Responsive public portfolio and functional admin dashboard

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. `/admin` redirects to `/admin/login` until an authorized administrator session exists.

## Supabase setup

1. Create a Supabase project.
2. Configure Authentication email/password sign-in.
3. Apply the migration:

```bash
npx supabase db push
```

If Supabase CLI is not initialized yet:

```bash
npx supabase init
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

The initial migration creates tables, indexes, triggers, RLS policies, contact rate limiting, public/private storage buckets, and storage policies. Apply `202612090002_security_architecture_audit.sql` after the initial migration. This follow-up migration is non-destructive and preserves existing records; it hardens public profile access, contact submission, singleton constraints, technology normalization, and media publication. Apply migrations through Supabase SQL Editor or Supabase CLI with an authorized database session.

Set these environment variables:

```text
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Never expose a Supabase service-role key to browser code or this repository.

## Create the initial administrator

1. In Supabase Authentication, create the administrator email/password user manually.
2. Copy the new user's UUID.
3. Run this SQL in the Supabase SQL editor, replacing the UUID:

```sql
insert into public.admin_users (user_id, is_active)
values ('00000000-0000-0000-0000-000000000000', true)
on conflict (user_id) do update set is_active = true;
```

Only users listed in `admin_users` receive administrator access. Authentication alone is not sufficient.

## Storage

The migration creates:

- `portfolio-public`: public images and PDFs
- `portfolio-private`: private uploads and documents

Upload through `/admin/media`. The route validates MIME types and file size and creates media records. Private files must use signed URLs or private bucket access outside public rendering.

## Public content

There is no fictional portfolio content in source code. The public site remains accessible with an empty database and displays only real published records.

Project publishing rules require:

- `status = 'published'`
- `is_published = true`
- `is_visible = true`

## Development commands

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
npm start
```

## Vercel deployment

1. Import the repository into Vercel.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` to production values.
3. Deploy.
4. Add the production URL to Supabase Authentication redirect URLs where required.

## Production verification

- `/` loads anonymously.
- `/projects` loads only published projects.
- `/projects/[slug]` returns 404 for drafts and missing slugs publicly.
- `/admin` redirects to `/admin/login` without an authorized session.
- Authenticated non-admin accounts receive no dashboard access.
- Draft projects and private media remain inaccessible publicly.
- Contact submissions are stored in `contact_messages` and rate-limited.
- Test RLS as anonymous, authenticated non-admin, and authorized administrator identities.

## Security notes

- All admin mutations require centralized server-side administrator checks.
- RLS protects public and private database operations.
- Contact message reads and writes are restricted appropriately.
- Rich text is rendered without raw HTML support.
- File MIME type and size are validated server-side.
- Administrator privileges are stored only in the `admin_users` allowlist, not user metadata.
