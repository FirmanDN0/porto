begin;

-- RLS policies on public tables and storage.objects evaluate public.is_admin()
-- even for anonymous SELECTs. Revoking execute from anon caused
-- "permission denied for function is_admin" on public queries.
-- is_admin() safely returns false when auth.uid() is null.
grant execute on function public.is_admin() to anon, authenticated;

-- Ensure project gallery URLs are also recognized as active media references.
create or replace function public.media_asset_is_referenced(p_asset_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.media_assets m
    where m.id = p_asset_id
      and (
        exists (
          select 1
          from public.project_images pi
          where pi.media_asset_id = p_asset_id
             or (m.public_url is not null and pi.image_url = m.public_url)
        )
        or exists (
          select 1
          from public.projects p
          where p.thumbnail_url = m.public_url
             or p.cover_image_url = m.public_url
        )
        or exists (
          select 1
          from public.profiles p
          where p.profile_image_url = m.public_url
             or p.cv_url = m.public_url
        )
        or exists (
          select 1
          from public.education e
          where e.institution_logo_url = m.public_url
        )
        or exists (
          select 1
          from public.experiences e
          where e.organization_logo_url = m.public_url
        )
        or exists (
          select 1
          from public.certifications c
          where c.certificate_image_url = m.public_url
        )
        or exists (
          select 1
          from public.site_settings s
          where s.favicon_url = m.public_url
             or s.website_logo_url = m.public_url
             or s.open_graph_image_url = m.public_url
        )
      )
  );
$$;

revoke execute on function public.media_asset_is_referenced(uuid) from public, anon;
grant execute on function public.media_asset_is_referenced(uuid) to authenticated;

commit;
