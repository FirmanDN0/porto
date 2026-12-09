# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL, Supabase Authentication, Supabase Storage, and Vercel. Delegated to the implementation agent; no separate backend framework.

## Users

- Primary: visitors evaluating Firman Dwi Nugraha's professional work and contacting or hiring him.
- Secondary: Firman Dwi Nugraha, as the single authorized administrator managing the portfolio through `/admin`.

## Product Purpose

Publish a dynamic, secure personal portfolio whose public content is managed through a private Supabase-backed CMS, without personal content or projects being hardcoded in the application.

## Positioning

The website presents real supplied work and profile data through a focused public experience while providing a practical single-owner CMS for ongoing content and media management.

## Operating Context

- Public pages remain available without authentication.
- `/admin` and protected admin routes require authentication and server-verified administrator authorization.
- Supabase supplies public content reads, private authenticated writes, storage, and contact submissions.
- The administrator may publish or hide content and reorder sections and records.

## Capabilities and Constraints

- Public routes include `/`, `/projects`, and `/projects/[slug]`.
- Admin routes include `/admin/login` and protected modules under `/admin`.
- Published and visible data may appear publicly; drafts and private media may not.
- All portfolio text, projects, media, social links, education, experience, skills, certifications, and settings must come from Supabase.
- The initial database may be empty, so the public interface must provide a useful but neutral empty state.
- No public registration is included.
- WCAG 2.2 AA, responsive layouts, no exposed secrets, RLS, and server-side validation are required.

## Brand Commitments

- The public site must not resemble a generic portfolio template or AI-generated dashboard aesthetic.
- Public copy and visuals must use only factual data supplied through the CMS.
- The public experience and admin CMS may differ visually but must remain internally consistent.
- Developer or system terminology must not appear as public interface copy.

## Evidence on Hand

No portfolio profile, project, education, experience, skill, certification, photograph, logo, or CV data is currently supplied. These are explicit empty-state inputs managed in Supabase and must not be invented.

## Product Principles

- Make real content lead, with no fake statistics or placeholder personal claims.
- Keep public navigation and access independent of authentication.
- Separate public reads from authorized administrative mutations.
- Prefer direct, scan-friendly layouts and native interaction patterns.
- Fail visibly and helpfully for users while exposing no private implementation detail.

## Accessibility & Inclusion

Target WCAG 2.2 AA for keyboard navigation, contrast, focus indicators, form labels, dialogs, motion, and responsive behavior.
