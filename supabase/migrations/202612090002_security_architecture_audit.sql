begin;

-- Public profile projection. Private values remain admin-only in profiles.
drop policy if exists "public read profile" on public.profiles;
drop policy if exists "admin profile all" on public.profiles;
create policy "admin profile all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

revoke all on table public.profiles from anon;
grant select on table public.profiles to authenticated;

create or replace view public.public_profiles as
select
  id,
  full_name,
  professional_title,
  headline,
  short_introduction,
  detailed_biography,
  profile_image_url,
  location,
  availability_status,
  personal_interests,
  cv_url,
  primary_cta_label,
  primary_cta_url,
  secondary_cta_label,
  secondary_cta_url,
  show_email,
  show_phone,
  case when show_email then email else null end as email,
  case when show_phone then phone else null end as phone
from public.profiles;

revoke all on table public.public_profiles from public;
grant select on table public.public_profiles to anon, authenticated;

-- Privilege audit: admin-only operations require authenticated admin authorization.
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Normalize project technologies into project_technologies.
do $$
declare
  project_row record;
  technology_name text;
  technology_slug text;
  technology_id uuid;
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'projects' and column_name = 'technologies'
  ) then
    for project_row in select id, technologies from public.projects where technologies is not null loop
      foreach technology_name in array project_row.technologies loop
        technology_name := btrim(technology_name);
        if technology_name <> '' then
          technology_slug := lower(regexp_replace(technology_name, '[^a-zA-Z0-9]+', '-', 'g'));
          technology_slug := trim(both '-' from technology_slug);
          if technology_slug = '' then
            technology_slug := 'technology-' || left(md5(technology_name), 8);
          end if;

          insert into public.technologies(name, slug)
          values (technology_name, technology_slug)
          on conflict (slug) do update set name = excluded.name
          returning id into technology_id;

          insert into public.project_technologies(project_id, technology_id)
          values (project_row.id, technology_id)
          on conflict do nothing;
        end if;
      end loop;
    end loop;
    alter table public.projects drop column technologies;
  end if;
end $$;

-- Canonical publication state and index cleanup.
update public.projects
set
  is_published = (status = 'published'),
  is_visible = case when status = 'published' then is_visible else false end
where status <> 'published' or is_published is distinct from (status = 'published');

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'projects_publication_consistent'
      and conrelid = 'public.projects'::regclass
  ) then
    alter table public.projects
      add constraint projects_publication_consistent
      check (status <> 'published' or (is_published and is_visible));
  end if;
end $$;

drop index if exists public.projects_slug_idx;

create or replace function public.normalize_project_publication()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  if new.status = 'published' then
    new.is_published := true;
  else
    new.is_published := false;
  end if;
  if new.status <> 'published' then
    new.is_visible := false;
  end if;
  return new;
end;
$$;

drop trigger if exists projects_publication_normalized on public.projects;
create trigger projects_publication_normalized before insert or update of status, is_published, is_visible
  on public.projects for each row execute function public.normalize_project_publication();

-- Project dates and public content date validation.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'projects_dates_valid' and conrelid = 'public.projects'::regclass) then
    alter table public.projects add constraint projects_dates_valid check (development_end_date is null or development_start_date is null or development_end_date >= development_start_date);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'education_dates_valid' and conrelid = 'public.education'::regclass) then
    alter table public.education add constraint education_dates_valid check (end_date is null or start_date is null or end_date >= start_date);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'experiences_dates_valid' and conrelid = 'public.experiences'::regclass) then
    alter table public.experiences add constraint experiences_dates_valid check (end_date is null or start_date is null or end_date >= start_date);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'certifications_dates_valid' and conrelid = 'public.certifications'::regclass) then
    alter table public.certifications add constraint certifications_dates_valid check (expiration_date is null or issue_date is null or expiration_date >= issue_date);
  end if;
end $$;

-- JSON shape validation.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_interests_array' and conrelid = 'public.profiles'::regclass) then
    alter table public.profiles add constraint profiles_interests_array check (jsonb_typeof(personal_interests) = 'array');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projects_features_array' and conrelid = 'public.projects'::regclass) then
    alter table public.projects add constraint projects_features_array check (jsonb_typeof(features) = 'array');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'projects_links_array' and conrelid = 'public.projects'::regclass) then
    alter table public.projects add constraint projects_links_array check (jsonb_typeof(additional_links) = 'array');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'experiences_responsibilities_array' and conrelid = 'public.experiences'::regclass) then
    alter table public.experiences add constraint experiences_responsibilities_array check (jsonb_typeof(responsibilities) = 'array');
  end if;
end $$;

-- Singleton protection for profiles and site_settings.
create or replace function public.enforce_singleton()
returns trigger language plpgsql security invoker set search_path = public as $$
declare
  existing_count integer;
begin
  if tg_op = 'INSERT' or tg_op = 'UPDATE' then
    execute format('select count(*) from %I.%I', tg_table_schema, tg_table_name) into existing_count;
    if existing_count >= 1 and tg_op = 'INSERT' then
      raise exception 'Singleton table % already contains a record', tg_table_name;
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.enforce_singleton() from public, anon, authenticated;

drop trigger if exists profiles_singleton on public.profiles;
create trigger profiles_singleton before insert on public.profiles for each row execute function public.enforce_singleton();

drop trigger if exists site_settings_singleton on public.site_settings;
create trigger site_settings_singleton before insert on public.site_settings for each row execute function public.enforce_singleton();

-- Updated-at triggers for missing tables.
do $$
declare
  current_table_name text;
begin
  foreach current_table_name in array array['project_categories','project_images','skill_categories','site_settings','site_sections'] loop
    if to_regclass('public.' || current_table_name) is not null and exists (
      select 1 from information_schema.columns c
      where c.table_schema = 'public'
        and c.table_name = current_table_name
        and c.column_name = 'updated_at'
    ) then
      execute format('drop trigger if exists %I_updated on public.%I', current_table_name, current_table_name);
      execute format('create trigger %I_updated before update on public.%I for each row execute function public.set_updated_at()', current_table_name, current_table_name);
    end if;
  end loop;
end $$;

-- Foreign key for project gallery media assets.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'project_images_media_asset_id_fkey'
      and conrelid = 'public.project_images'::regclass
  ) then
    alter table public.project_images
      add constraint project_images_media_asset_id_fkey
      foreign key (media_asset_id) references public.media_assets(id) on delete set null;
  end if;
end $$;

-- Media publication metadata and reference protection.
alter table public.media_assets add column if not exists is_public boolean not null default false;
update public.media_assets set is_public = (public_url is not null) where is_public = false;

drop policy if exists "public read visible media" on public.media_assets;
create policy "public read public media" on public.media_assets
  for select using (is_public = true);

create or replace function public.media_asset_is_referenced(p_asset_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.project_images where media_asset_id = p_asset_id
  ) or exists (
    select 1 from public.media_assets m
    where m.id = p_asset_id
      and (
        exists (select 1 from public.projects p where p.thumbnail_url = m.public_url or p.cover_image_url = m.public_url)
        or exists (select 1 from public.profiles p where p.profile_image_url = m.public_url or p.cv_url = m.public_url)
        or exists (select 1 from public.education e where e.institution_logo_url = m.public_url)
        or exists (select 1 from public.experiences e where e.organization_logo_url = m.public_url)
        or exists (select 1 from public.certifications c where c.certificate_image_url = m.public_url)
        or exists (select 1 from public.site_settings s where s.favicon_url = m.public_url or s.website_logo_url = m.public_url or s.open_graph_image_url = m.public_url)
      )
  );
$$;

revoke execute on function public.media_asset_is_referenced(uuid) from public, anon;
grant execute on function public.media_asset_is_referenced(uuid) to authenticated;

-- Remove anonymous contact INSERT and old split rate-limit flow.
drop policy if exists "public insert contact messages" on public.contact_messages;
revoke insert, update, delete on table public.contact_messages from anon, authenticated;
revoke all on table public.contact_rate_limits from anon, authenticated;
revoke execute on function public.check_contact_rate_limit(text) from public, anon, authenticated;

drop policy if exists "public read portfolio public bucket" on storage.objects;
create policy "public read published portfolio media"
  on storage.objects for select using (
    bucket_id = 'portfolio-public'
    and exists (
      select 1 from public.media_assets m
      where m.storage_bucket = 'portfolio-public'
        and m.storage_path = name
        and m.is_public = true
    )
  );

create or replace function public.submit_contact_message(
  p_name text,
  p_email text,
  p_subject text,
  p_message text,
  p_ip_hash text,
  p_honeypot text default ''
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  if p_honeypot is not null and btrim(p_honeypot) <> '' then
    return true;
  end if;

  p_name := btrim(p_name);
  p_email := lower(btrim(p_email));
  p_subject := btrim(coalesce(p_subject, ''));
  p_message := btrim(p_message);
  p_ip_hash := btrim(p_ip_hash);

  if char_length(p_name) < 2 or char_length(p_name) > 100 then
    raise exception 'Invalid sender name';
  end if;
  if char_length(p_email) < 3 or char_length(p_email) > 254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Invalid email address';
  end if;
  if char_length(p_subject) > 180 then
    raise exception 'Invalid subject';
  end if;
  if char_length(p_message) < 10 or char_length(p_message) > 5000 then
    raise exception 'Invalid message';
  end if;
  if char_length(p_ip_hash) < 32 or char_length(p_ip_hash) > 128 then
    raise exception 'Invalid submission origin';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_ip_hash));
  delete from public.contact_rate_limits where created_at < now() - interval '1 hour';

  select count(*) into recent_count
  from public.contact_rate_limits
  where ip_hash = p_ip_hash
    and created_at > now() - interval '10 minutes';

  if recent_count >= 5 then
    return false;
  end if;

  insert into public.contact_rate_limits(ip_hash) values (p_ip_hash);
  insert into public.contact_messages(sender_name, email, subject, message)
  values (p_name, p_email, nullif(p_subject, ''), p_message);
  return true;
end;
$$;

revoke execute on function public.submit_contact_message(text,text,text,text,text,text) from public;
grant execute on function public.submit_contact_message(text,text,text,text,text,text) to anon, authenticated;

commit;
