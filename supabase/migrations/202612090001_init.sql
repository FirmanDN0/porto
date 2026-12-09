create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid() and is_active = true
  );
$$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default '',
  professional_title text not null default '',
  headline text not null default '',
  short_introduction text not null default '',
  detailed_biography text not null default '',
  profile_image_url text,
  location text,
  email text,
  phone text,
  availability_status text,
  personal_interests jsonb not null default '[]'::jsonb,
  cv_url text,
  primary_cta_label text,
  primary_cta_url text,
  secondary_cta_label text,
  secondary_cta_url text,
  show_email boolean not null default true,
  show_phone boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  short_description text,
  detailed_description text,
  category_id uuid references public.project_categories(id) on delete set null,
  thumbnail_url text,
  cover_image_url text,
  technologies text[] not null default '{}',
  development_start_date date,
  development_end_date date,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  project_role text,
  github_url text,
  live_demo_url text,
  additional_links jsonb not null default '[]'::jsonb,
  background text,
  problem_statement text,
  proposed_solution text,
  features jsonb not null default '[]'::jsonb,
  development_process text,
  technical_architecture text,
  outcomes text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  media_asset_id uuid,
  image_url text not null,
  alt_text text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.technologies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  icon text,
  description text,
  external_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.project_technologies (
  project_id uuid not null references public.projects(id) on delete cascade,
  technology_id uuid not null references public.technologies(id) on delete cascade,
  primary key (project_id, technology_id)
);

create table public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid references public.skill_categories(id) on delete set null,
  icon text,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.education (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  institution_logo_url text,
  field_of_study text,
  degree text,
  start_date date,
  end_date date,
  currently_studying boolean not null default false,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  organization_name text not null,
  organization_logo_url text,
  position text not null,
  experience_type text,
  location text,
  start_date date,
  end_date date,
  currently_active boolean not null default false,
  description text,
  responsibilities jsonb not null default '[]'::jsonb,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  issuing_organization text,
  issue_date date,
  expiration_date date,
  credential_id text,
  credential_url text,
  certificate_image_url text,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform_name text not null,
  profile_url text not null,
  platform_icon text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  original_name text,
  storage_bucket text not null,
  storage_path text not null,
  public_url text,
  mime_type text,
  file_size bigint,
  alt_text text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(storage_bucket, storage_path)
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean not null default false,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.contact_rate_limits (
  id uuid primary key default gen_random_uuid(),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  website_title text,
  website_description text,
  favicon_url text,
  website_logo_url text,
  default_seo_title text,
  default_seo_description text,
  open_graph_image_url text,
  footer_content text,
  copyright_text text,
  navigation_config jsonb not null default '[]'::jsonb,
  contact_form_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  title text,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index projects_public_idx on public.projects(is_published, is_visible, display_order) where is_published = true and is_visible = true;
create index projects_slug_idx on public.projects(slug);
create index skills_visible_idx on public.skills(is_visible, display_order);
create index education_visible_idx on public.education(is_visible, display_order);
create index experiences_visible_idx on public.experiences(is_visible, display_order);
create index certifications_visible_idx on public.certifications(is_visible, display_order);
create index contact_messages_status_idx on public.contact_messages(is_read, is_archived, created_at desc);
create index contact_rate_limits_ip_time_idx on public.contact_rate_limits(ip_hash, created_at desc);

create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();
create trigger projects_updated before update on public.projects for each row execute function public.set_updated_at();
create trigger technologies_updated before update on public.technologies for each row execute function public.set_updated_at();
create trigger skills_updated before update on public.skills for each row execute function public.set_updated_at();
create trigger education_updated before update on public.education for each row execute function public.set_updated_at();
create trigger experiences_updated before update on public.experiences for each row execute function public.set_updated_at();
create trigger certifications_updated before update on public.certifications for each row execute function public.set_updated_at();
create trigger social_links_updated before update on public.social_links for each row execute function public.set_updated_at();
create trigger media_assets_updated before update on public.media_assets for each row execute function public.set_updated_at();
create trigger site_settings_updated before update on public.site_settings for each row execute function public.set_updated_at();
create trigger site_sections_updated before update on public.site_sections for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.project_categories enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.technologies enable row level security;
alter table public.project_technologies enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experiences enable row level security;
alter table public.certifications enable row level security;
alter table public.social_links enable row level security;
alter table public.media_assets enable row level security;
alter table public.contact_messages enable row level security;
alter table public.contact_rate_limits enable row level security;
alter table public.site_settings enable row level security;
alter table public.site_sections enable row level security;

-- Public reads
create policy "public read profile" on public.profiles for select using (true);
create policy "public read visible categories" on public.project_categories for select using (is_visible = true);
create policy "public read published projects" on public.projects for select using (is_published = true and is_visible = true and status = 'published');
create policy "public read published project images" on public.project_images for select using (exists (select 1 from public.projects p where p.id = project_id and p.is_published = true and p.is_visible = true and p.status = 'published'));
create policy "public read technologies" on public.technologies for select using (true);
create policy "public read project technologies" on public.project_technologies for select using (exists (select 1 from public.projects p where p.id = project_id and p.is_published = true and p.is_visible = true and p.status = 'published'));
create policy "public read visible skill categories" on public.skill_categories for select using (is_visible = true);
create policy "public read visible skills" on public.skills for select using (is_visible = true);
create policy "public read visible education" on public.education for select using (is_visible = true);
create policy "public read visible experiences" on public.experiences for select using (is_visible = true);
create policy "public read visible certifications" on public.certifications for select using (is_visible = true);
create policy "public read visible social links" on public.social_links for select using (is_visible = true);
create policy "public read visible media" on public.media_assets for select using (public_url is not null);
create policy "public read settings" on public.site_settings for select using (true);
create policy "public read visible sections" on public.site_sections for select using (is_visible = true);

-- Administrator access
create policy "admin read allowlist" on public.admin_users for select using (public.is_admin());
create policy "admin profile all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin project categories all" on public.project_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin projects all" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "admin project images all" on public.project_images for all using (public.is_admin()) with check (public.is_admin());
create policy "admin technologies all" on public.technologies for all using (public.is_admin()) with check (public.is_admin());
create policy "admin project technologies all" on public.project_technologies for all using (public.is_admin()) with check (public.is_admin());
create policy "admin skill categories all" on public.skill_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "admin skills all" on public.skills for all using (public.is_admin()) with check (public.is_admin());
create policy "admin education all" on public.education for all using (public.is_admin()) with check (public.is_admin());
create policy "admin experiences all" on public.experiences for all using (public.is_admin()) with check (public.is_admin());
create policy "admin certifications all" on public.certifications for all using (public.is_admin()) with check (public.is_admin());
create policy "admin social links all" on public.social_links for all using (public.is_admin()) with check (public.is_admin());
create policy "admin media all" on public.media_assets for all using (public.is_admin()) with check (public.is_admin());
create policy "admin contact all" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
create policy "admin settings all" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin sections all" on public.site_sections for all using (public.is_admin()) with check (public.is_admin());

-- Public contact submission and serverless rate limiting
create policy "public insert contact messages" on public.contact_messages for insert with check (
  char_length(sender_name) between 2 and 100
  and char_length(email) between 3 and 254
  and char_length(message) between 10 and 5000
);

create or replace function public.check_contact_rate_limit(p_ip_hash text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  recent_count integer;
begin
  delete from public.contact_rate_limits where created_at < now() - interval '1 hour';
  select count(*) into recent_count from public.contact_rate_limits
  where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes';
  if recent_count >= 5 then
    return false;
  end if;
  insert into public.contact_rate_limits(ip_hash) values (p_ip_hash);
  return true;
end;
$$;

grant execute on function public.check_contact_rate_limit(text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-public', 'portfolio-public', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','application/pdf']),
  ('portfolio-private', 'portfolio-private', false, 20971520, array['image/jpeg','image/png','image/webp','image/gif','application/pdf'])
  on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "public read portfolio public bucket" on storage.objects for select using (bucket_id = 'portfolio-public');
create policy "admin read private bucket" on storage.objects for select using (bucket_id = 'portfolio-private' and public.is_admin());
create policy "admin upload portfolio buckets" on storage.objects for insert with check (bucket_id in ('portfolio-public','portfolio-private') and public.is_admin());
create policy "admin update portfolio buckets" on storage.objects for update using (bucket_id in ('portfolio-public','portfolio-private') and public.is_admin()) with check (bucket_id in ('portfolio-public','portfolio-private') and public.is_admin());
create policy "admin delete portfolio buckets" on storage.objects for delete using (bucket_id in ('portfolio-public','portfolio-private') and public.is_admin());
