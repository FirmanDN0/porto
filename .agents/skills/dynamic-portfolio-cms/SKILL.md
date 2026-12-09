---
name: dynamic-portfolio-cms
description: 'Build, secure, audit, and deploy a dynamic Next.js personal portfolio with Supabase PostgreSQL, Authentication, Storage, and an admin CMS. Use for portfolio CMS implementation, Supabase migrations and RLS, protected admin dashboards, project CRUD, public project pages, contact forms, responsive UI/UX, SEO, or Vercel deployment.'
---

# Dynamic Portfolio CMS

## Outcome

Build a production-ready Next.js App Router portfolio with a public website and a single-owner, server-authorized Supabase admin CMS. The public site must remain accessible without authentication and must render no fictional content. Administrative data and mutations must persist to Supabase.

Use this workflow for complete implementations or focused work within the same portfolio architecture.

## Required Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Authentication
- Supabase Storage
- Vercel

Do not introduce Express, Laravel, NestJS, FastAPI, or another separate backend framework. Avoid unnecessary state libraries and infrastructure.

## Operating Rules

1. Never hardcode portfolio content, including profile data, projects, skills, education, experience, certifications, testimonials, or achievements.
2. Start from the existing repository. Do not replace established project conventions without a concrete requirement.
3. Public pages use Server Components and public read access only. Admin mutations use centralized server-side authorization and RLS.
4. Authentication and authorization are separate. Being signed in does not grant administrator access.
5. Use no-service-role-key normal application operations. Keep service-role credentials only in server-only setup or migration workflows.
6. Publicly readable content must be published and visible. Drafts and private previews must never appear in public queries or cached public responses.
7. Validate every mutation on the server. Render rich text safely and prevent XSS.
8. Before declaring work complete, run lint, type checking, a production build, focused security checks, and browser verification.

## Phase 1: Inspect and Plan

1. Inspect the repository, package scripts, framework version, existing routes, components, styles, and environment setup.
2. Read applicable design skills before frontend implementation:
   - [Frontend design](../frontend-design/SKILL.md)
   - [Impeccable](../impeccable/SKILL.md)
   - [Taste skill](../design-taste-frontend/SKILL.md)
3. Identify the smallest complete implementation slice that demonstrates real public and admin behavior.
4. Define route ownership:
   - `/` public portfolio
   - `/projects` published projects
   - `/projects/[slug]` published project detail
   - `/admin/login` login
   - `/admin` and protected admin routes require authorization
5. Define database entities, relationships, publish states, visibility states, display ordering, timestamps, and media references.

Create a short implementation plan only when the work is substantial. Mark the first grounded edit or validation action before continuing.

## Phase 2: Establish Visual Direction

Do not default to a generic portfolio template.

1. Analyze the person, content density, and available assets. Choose typography, spacing, layout, and interaction patterns based on the actual use case.
2. Preserve strong hierarchy, readable text, WCAG 2.2 AA contrast, keyboard access, and reduced-motion support.
3. Avoid repetitive card grids, gradients used as decoration, glassmorphism, percentage skill bars, fake statistics, fictional testimonials, and emojis as interface icons.
4. Keep the public site expressive and portfolio-oriented. Keep the CMS quiet, dense, efficient, and operational.
5. Build reusable public and admin component patterns rather than one-off page structures.

## Phase 3: Initialize the Application

1. Configure Next.js, TypeScript, Tailwind, Supabase browser/server utilities, environment variables, and strict lint/type settings.
2. Create `.env.example` with only safe public names and placeholders.
3. Create the public and protected route structure.
4. Add loading, error, and not-found states.
5. Configure metadata defaults, robots, sitemap, and canonical URL behavior.

## Phase 4: Database and Security

Create reproducible Supabase migrations for the complete schema.

### Core Tables

Use normalized tables for:

- `admin_users`
- `profiles`
- `projects`
- `project_categories`
- `project_images`
- `technologies`
- `project_technologies`
- `skill_categories`
- `skills`
- `education`
- `experiences`
- `certifications`
- `social_links`
- `media_assets`
- `contact_messages`
- `site_settings`
- `site_sections`

Refine names and fields only when the implementation requires it. Preserve referential integrity and safe delete behavior.

### Schema Requirements

- UUID primary keys where appropriate
- Foreign keys and unique constraints
- Publication and visibility flags
- Display ordering
- `created_at` and `updated_at`
- Updated timestamp triggers
- Check constraints for publication/status values
- Indexes for public listing queries, slugs, statuses, categories, and foreign keys

### Authorization

1. Add an allowlist or equivalent server-controlled administrator record.
2. Centralize `getAuthenticatedUser`, `requireAdmin`, and admin session checks.
3. Apply checks to layouts, Server Actions, Route Handlers, private content queries, previews, and storage operations.
4. Never use `admin_users` or user metadata as editable client-controlled privilege state.
5. Use RLS for database writes and reads. Public anonymous access must read only published and visible content.

### RLS Verification

Test at least:

- Anonymous visitor
- Authenticated non-admin
- Authorized administrator

Verify that drafts, private project relationships, contact messages, private settings, and private media remain inaccessible outside administrator authorization.

## Phase 5: Supabase Storage

Configure intentional public and private buckets, such as:

- Public profile and website assets
- Public project media
- Public education, organization, and certification media
- Private draft or restricted documents

For every upload:

1. Require an authorized administrator.
2. Validate MIME type and maximum file size on the server.
3. Generate safe unique object names.
4. Store asset metadata and alternative text.
5. Prevent deletion of actively referenced media, or provide explicit replacement and orphan cleanup.
6. Use signed URLs for private media. Never expose private buckets as public URLs.

## Phase 6: Admin Dashboard

Implement real persisted CRUD modules, not simulated client-side interfaces.

Minimum modules:

- Overview
- Profile
- Projects
- Categories
- Technologies
- Skills
- Education
- Experiences
- Certifications
- Messages
- Media
- Social Links
- Website Settings

### Dashboard Overview

Return real counts and recently updated records:

- All, published, draft, and featured projects
- Skills
- Education records
- Experiences
- Certifications
- Unread messages
- Recently updated content

Use quick actions for common mutations.

### Project Management

Support create, edit, delete, duplicate, preview, publish, unpublish, feature, category assignment, technology assignment, image upload, gallery ordering, project ordering, search, and filtering.

Require confirmation before destructive operations. Project previews must use an administrator-only route or query and must never leak in public caches.

### Remaining Modules

Use consistent server-validated forms, tables or lists, search/filter controls, pagination when needed, loading states, empty states, toast feedback, and clear mutation errors.

For profile, skill categories, social links, and settings, expose only fields that are meaningful to the data model and public rendering.

## Phase 7: Public Portfolio

Build an empty-data-friendly public experience. Sections with no published visible records must disappear automatically.

### Public Sections

- Hero
- About
- Featured and all projects
- Skills grouped by configured categories
- Education
- Experience
- Certifications
- Contact
- Footer

Manage only real content retrieved from Supabase. Optional fields must remain absent when empty.

### Projects

- `/projects` shows published projects only.
- `/projects/[slug]` resolves a published project by unique slug.
- Unpublished projects return a non-disclosing public 404 response.
- Use flexible case-study fields and hide empty optional sections.
- Render Markdown or rich text with a safe allowlist and sanitize untrusted HTML.
- Support cover, thumbnail, gallery, technologies, external links, status, role, dates, and SEO fields.

### Contact Form

Implement server-side validation for name, email, subject, and message. Add length limits, email validation, honeypot protection, persistent serverless rate limiting, and generic submission confirmation.

Store submissions in Supabase. Never expose contact messages anonymously.

## Phase 8: Cache and Revalidation

Use the smallest cache scope that remains correct.

1. Keep public reads separate from administrator reads.
2. Revalidate public routes and cache tags after published content mutations.
3. Refresh affected admin data after mutations.
4. Ensure drafts and private media cannot enter public caches.
5. Update sitemap entries for published projects.

## Phase 9: SEO and Metadata

Generate dynamic metadata from real profile, project, settings, and media data.

Public requirements:

- Semantic title hierarchy
- Canonical URLs
- Dynamic descriptions and titles
- Open Graph metadata
- Responsive images and descriptive alternative text
- XML sitemap
- Robots rules
- Structured data only for real content

Admin requirements:

- `noindex`, `nofollow` metadata
- No public navigation entry
- No sitemap inclusion
- No public registration route

## Phase 10: Quality Gates

### Functional Verification

- `/` is public without authentication.
- `/admin/login` is separate and has no redirect loop.
- `/admin` redirects unauthorized users to login.
- Logout returns to `/`.
- Authorized administrators can complete all CRUD workflows.
- Draft and private content cannot be accessed publicly.
- Contact submission works and messages remain protected.

### Security Verification

- RLS tested with anonymous, non-admin, and admin identities
- Storage policies tested for reads and writes
- Server Actions and Route Handlers recheck authorization
- No secrets or service-role keys are exposed to browser code
- Rich text, filenames, URLs, and form inputs are validated

### UI Verification

- Desktop and mobile layouts have no horizontal overflow
- Keyboard navigation and focus states work
- Forms expose accessible labels and validation
- Dialogs trap and restore focus correctly
- Loading, error, success, and empty states are coherent
- Public and admin themes remain intentional and readable
- Browser screenshots verify that the actual interface renders correctly

### Required Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Run focused tests where available. Do not claim test success until commands or browser checks have actually completed.

## Phase 11: Documentation and Deployment

Update or create:

- `README.md`
- `.env.example`
- `supabase/migrations/`
- `supabase/config.toml` if used
- Database types or generation instructions
- Vercel configuration guidance

Document:

1. Local setup and dependencies
2. Supabase project setup
3. Migration commands
4. Storage bucket and policy setup
5. Initial administrator account creation
6. Authentication redirect configuration
7. Environment variables
8. Vercel deployment
9. Production verification
10. Troubleshooting and security considerations

## Completion Checklist

- Public `/` works anonymously and is free of admin navigation.
- Protected admin routes redirect unauthenticated users to `/admin/login`.
- Only allowlisted administrators can mutate or read private content.
- Every relevant portfolio module supports real persistent CRUD.
- Published content changes appear without redeployment.
- Draft projects and private media remain inaccessible publicly.
- Database, RLS, storage, contact submissions, and previews are secured.
- Public and admin views are responsive and accessible.
- SEO metadata, sitemap, robots, and structured data are configured appropriately.
- Lint, type checking, build, security checks, and browser verification pass.
- Setup and deployment documentation is complete and credential-free.
