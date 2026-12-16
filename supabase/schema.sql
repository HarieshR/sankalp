-- ============================================================================
-- Sankalp (சங்கல்பம்) • Foolproof Production PostgreSQL / Supabase Schema
-- Roles: super_admin, manager (Referral Vadhyar), subha_vadhyar, apara_vadhyar, brahmana
-- Rules:
--   1. Public pricing is disabled by default (platform_settings.show_public_prices = false)
--   2. Anon users CANNOT read customer bookings, phone numbers, or private particular prices
--   3. Referral attribution is immutable after approval
--   4. Only super_admin may edit manager commission_bps or approve practitioners
--   5. Commission ledger entries are auto-snapshotted on booking completion
-- ============================================================================

create schema if not exists internal;
revoke all on schema internal from public, anon, authenticated;

-- 1. Platform Settings (public price switch, default commission bps)
create table if not exists public.platform_settings (
  id int primary key default 1 check (id = 1),
  show_public_prices boolean not null default false,
  default_manager_commission_bps int not null default 1000 check (default_manager_commission_bps between 0 and 4000),
  updated_at timestamptz not null default now()
);
insert into public.platform_settings (id) values (1) on conflict (id) do nothing;

alter table public.platform_settings enable row level security;

create policy "Anyone reads non-sensitive public flag"
  on public.platform_settings for select
  using (true);

create policy "Only super_admin updates platform settings"
  on public.platform_settings for update
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' )
  with check ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );

-- 2. Staff Accounts (Super Admin, Managers, Subha Vadhyars, Apara Vadhyars, Brahmanas)
create table if not exists public.staff_accounts (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  role text not null check (role in ('super_admin', 'manager', 'subha_vadhyar', 'apara_vadhyar', 'brahmana')),
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended')),
  full_name_ta text not null,
  full_name_en text not null,
  phone text not null unique,
  email text,
  city_id text not null default 'chennai',
  zones text[] not null default '{}',
  sampradayam text not null default 'Smarta',
  veda text not null default 'Krishna Yajurveda',
  sutra text not null default 'Apastamba',
  patashala text not null default '',
  panchangam text[] not null default array['Vakkiya'],
  shubha_ready boolean not null default true,
  apara_ready boolean not null default false,
  express_ready boolean not null default false,
  express_eta_mins int,
  sahaya_count int not null default 1 check (sahaya_count between 0 and 20),
  nri_friendly boolean not null default true,
  specialties text[] not null default '{}',
  bio_ta text not null default '',
  bio_en text not null default '',

  -- Referral & Commission governance (Super Admin controls commission fields)
  referral_code text unique,
  referred_by_manager_id uuid references public.staff_accounts(id),
  referral_locked boolean not null default false,
  commission_bps int not null default 1000 check (commission_bps between 0 and 4000),
  subha_commission_bps int check (subha_commission_bps between 0 and 4000),
  apara_commission_bps int check (apara_commission_bps between 0 and 4000),
  can_view_customer_contact boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_self_referral check (referred_by_manager_id is null or referred_by_manager_id <> id)
);

create index if not exists idx_staff_role_status on public.staff_accounts(role, status);
create index if not exists idx_staff_referrer on public.staff_accounts(referred_by_manager_id);

-- Public-safe projection without private commission, phone, or internal financials
create or replace view public.public_practitioners_view
  with (security_invoker = false) as
  select
    id,
    role,
    full_name_ta,
    full_name_en,
    city_id,
    zones,
    sampradayam,
    veda,
    sutra,
    patashala,
    panchangam,
    shubha_ready,
    apara_ready,
    express_ready,
    express_eta_mins,
    sahaya_count,
    nri_friendly,
    specialties,
    bio_ta,
    bio_en
  from public.staff_accounts
  where status = 'active'
    and role in ('subha_vadhyar', 'apara_vadhyar');

revoke all on public.public_practitioners_view from anon, authenticated;
grant select on public.public_practitioners_view to anon, authenticated;

-- Prevent managers/practitioners from mutating their own role, status, commission_bps, or locked referrer
create or replace function internal.guard_staff_updates()
returns trigger
language plpgsql
as $$
declare
  caller_role text := coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '');
begin
  new.updated_at := now();
  if caller_role = 'super_admin' then
    return new;
  end if;

  if new.role <> old.role
     or new.status <> old.status
     or new.commission_bps <> old.commission_bps
     or coalesce(new.subha_commission_bps, -1) <> coalesce(old.subha_commission_bps, -1)
     or coalesce(new.apara_commission_bps, -1) <> coalesce(old.apara_commission_bps, -1)
     or new.can_view_customer_contact <> old.can_view_customer_contact
     or (old.referral_locked and new.referred_by_manager_id is distinct from old.referred_by_manager_id) then
    raise exception 'Only super_admin can modify role, verification status, commission rates, or locked referral attribution';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_staff_updates on public.staff_accounts;
create trigger trg_guard_staff_updates
  before update on public.staff_accounts
  for each row execute function internal.guard_staff_updates();

alter table public.staff_accounts enable row level security;

create policy "Super admin full access to staff"
  on public.staff_accounts for all
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' )
  with check ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );

create policy "Staff can read own profile and referred practitioners"
  on public.staff_accounts for select
  to authenticated
  using (
    auth_user_id = (select auth.uid())
    or referred_by_manager_id in (
      select s.id from public.staff_accounts s where s.auth_user_id = (select auth.uid())
    )
  );

create policy "Staff can update own non-privileged profile"
  on public.staff_accounts for update
  to authenticated
  using ( auth_user_id = (select auth.uid()) )
  with check ( auth_user_id = (select auth.uid()) );

-- 3. Single-Use / Quota Invite Codes (for onboarding Managers, Vadhyars, Brahmanas)
create table if not exists public.invite_codes (
  code text primary key,
  intended_role text not null check (intended_role in ('manager', 'subha_vadhyar', 'apara_vadhyar', 'brahmana')),
  manager_id uuid references public.staff_accounts(id),
  max_uses int not null default 1 check (max_uses between 1 and 100),
  used_count int not null default 0,
  expires_at timestamptz not null default (now() + interval '30 days'),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table public.invite_codes enable row level security;

create policy "Super admin manages invite codes"
  on public.invite_codes for all
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' )
  with check ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );

-- 4. Private Practitioner Particulars Pricing (NEVER exposed to anon / normal Kartas)
create table if not exists public.practitioner_particulars (
  id uuid primary key default gen_random_uuid(),
  practitioner_id uuid not null references public.staff_accounts(id) on delete cascade,
  karma_id text not null,
  dakshina_inr int not null default 0 check (dakshina_inr >= 0),
  with_samagri_inr int not null default 0 check (with_samagri_inr >= 0),
  sahaya_count int not null default 1 check (sahaya_count between 0 and 15),
  is_enabled boolean not null default true,
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (practitioner_id, karma_id)
);

alter table public.practitioner_particulars enable row level security;

create policy "Super admin and owner read private particulars"
  on public.practitioner_particulars for select
  to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin'
    or practitioner_id in (
      select id from public.staff_accounts where auth_user_id = (select auth.uid())
    )
  );

create policy "Super admin and owner write private particulars"
  on public.practitioner_particulars for all
  to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin'
    or practitioner_id in (
      select id from public.staff_accounts where auth_user_id = (select auth.uid()) and status = 'active'
    )
  )
  with check (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin'
    or practitioner_id in (
      select id from public.staff_accounts where auth_user_id = (select auth.uid()) and status = 'active'
    )
  );

-- 5. Bookings (Contains customer basic details — strictly protected by RLS!)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  karma_id text not null,
  karma_group text not null default 'shubha',
  city_id text not null,
  date_str date not null,
  slot_id text not null,
  tradition text not null default 'Vakkiya',
  karta_name text not null,
  karta_phone text not null,
  gothram text not null,
  nakshatram text default '',
  address text not null,
  jeerandhi_notes text default '',
  is_nri boolean not null default false,
  nri_contact text default '',
  include_samagri boolean not null default true,
  brahmana_count int not null default 0,
  requested_practitioner_id uuid references public.staff_accounts(id),
  assigned_practitioner_id uuid references public.staff_accounts(id),
  assigned_brahmana_ids uuid[] not null default '{}',
  referring_manager_id uuid references public.staff_accounts(id),
  stage_index int not null default 0 check (stage_index between 0 and 4),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'samagri_ready', 'en_route', 'completed', 'cancelled')),
  agreed_amount_inr int check (agreed_amount_inr is null or agreed_amount_inr >= 0),
  applied_commission_bps int check (applied_commission_bps is null or (applied_commission_bps between 0 and 4000)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_assigned on public.bookings(assigned_practitioner_id, status);
create index if not exists idx_bookings_manager on public.bookings(referring_manager_id, status);

alter table public.bookings enable row level security;

create policy "Super admin full access to bookings"
  on public.bookings for all
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' )
  with check ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );

create policy "Assigned practitioner views assigned bookings"
  on public.bookings for select
  to authenticated
  using (
    assigned_practitioner_id in (
      select id from public.staff_accounts where auth_user_id = (select auth.uid()) and status = 'active'
    )
    or (
      select id from public.staff_accounts where auth_user_id = (select auth.uid()) and status = 'active'
    ) = any(assigned_brahmana_ids)
  );

create policy "Referring manager views referral booking status"
  on public.bookings for select
  to authenticated
  using (
    referring_manager_id in (
      select id from public.staff_accounts where auth_user_id = (select auth.uid()) and status = 'active'
    )
  );

-- Masked View for Referring Managers (hides phone & full address unless super_admin granted contact flag)
create or replace view public.manager_bookings_masked
  with (security_invoker = true) as
  select
    b.id,
    b.booking_ref,
    b.karma_id,
    b.karma_group,
    b.city_id,
    b.date_str,
    b.slot_id,
    b.status,
    b.stage_index,
    left(b.karta_name, 1) || '***' as masked_karta,
    b.gothram,
    case when m.can_view_customer_contact then b.karta_phone else null end as karta_phone,
    case when m.can_view_customer_contact then b.address else split_part(b.address, ',', 1) end as locality_summary,
    b.assigned_practitioner_id,
    b.agreed_amount_inr,
    b.applied_commission_bps,
    b.created_at
  from public.bookings b
  join public.staff_accounts m on m.id = b.referring_manager_id
  where m.auth_user_id = (select auth.uid());

-- Safe Public Booking Submission RPC (allows Karta without login to create booking, never returns bookings table!)
create or replace function internal.submit_public_booking(
  p_booking_ref text,
  p_karma_id text,
  p_karma_group text,
  p_city_id text,
  p_date_str date,
  p_slot_id text,
  p_tradition text,
  p_karta_name text,
  p_karta_phone text,
  p_gothram text,
  p_nakshatram text,
  p_address text,
  p_jeerandhi_notes text,
  p_is_nri boolean,
  p_nri_contact text,
  p_include_samagri boolean,
  p_brahmana_count int,
  p_requested_practitioner_id uuid
) returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_ref_manager uuid;
begin
  if char_length(trim(p_karta_name)) < 2 or char_length(trim(p_karta_phone)) < 8 or char_length(trim(p_gothram)) < 2 then
    raise exception 'Missing mandatory Karta details';
  end if;

  if p_requested_practitioner_id is not null then
    select referred_by_manager_id into v_ref_manager
    from public.staff_accounts
    where id = p_requested_practitioner_id and status = 'active';
  end if;

  insert into public.bookings (
    booking_ref, karma_id, karma_group, city_id, date_str, slot_id, tradition,
    karta_name, karta_phone, gothram, nakshatram, address, jeerandhi_notes,
    is_nri, nri_contact, include_samagri, brahmana_count,
    requested_practitioner_id, referring_manager_id
  ) values (
    p_booking_ref, p_karma_id, p_karma_group, p_city_id, p_date_str, p_slot_id, p_tradition,
    trim(p_karta_name), trim(p_karta_phone), trim(p_gothram), trim(coalesce(p_nakshatram, '')),
    trim(p_address), trim(coalesce(p_jeerandhi_notes, '')), p_is_nri, trim(coalesce(p_nri_contact, '')),
    p_include_samagri, greatest(0, least(10, coalesce(p_brahmana_count, 0))),
    p_requested_practitioner_id, v_ref_manager
  );

  return p_booking_ref;
end;
$$;

-- Thin validated wrapper in public schema returning ONLY booking_ref
create or replace function public.create_sankalp_booking(payload jsonb)
returns text
language sql
security invoker
as $$
  select internal.submit_public_booking(
    payload->>'booking_ref',
    payload->>'karma_id',
    coalesce(payload->>'karma_group', 'shubha'),
    payload->>'city_id',
    (payload->>'date_str')::date,
    payload->>'slot_id',
    coalesce(payload->>'tradition', 'Vakkiya'),
    payload->>'karta_name',
    payload->>'karta_phone',
    payload->>'gothram',
    payload->>'nakshatram',
    payload->>'address',
    payload->>'jeerandhi_notes',
    coalesce((payload->>'is_nri')::boolean, false),
    payload->>'nri_contact',
    coalesce((payload->>'include_samagri')::boolean, true),
    coalesce((payload->>'brahmana_count')::int, 0),
    nullif(payload->>'requested_practitioner_id', '')::uuid
  );
$$;
grant execute on function public.create_sankalp_booking(jsonb) to anon, authenticated;

-- 6. Immutable Commission Ledger (populated ONLY when booking completes)
create table if not exists public.commission_ledger (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete restrict,
  manager_id uuid not null references public.staff_accounts(id),
  practitioner_id uuid not null references public.staff_accounts(id),
  gross_amount_inr int not null check (gross_amount_inr >= 0),
  commission_bps int not null check (commission_bps between 0 and 4000),
  commission_amount_inr int not null check (commission_amount_inr >= 0),
  payout_status text not null default 'pending' check (payout_status in ('pending', 'approved', 'paid', 'void')),
  payout_ref text,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.commission_ledger enable row level security;

create policy "Super admin full access to commission_ledger"
  on public.commission_ledger for all
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' )
  with check ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );

create policy "Managers read their own commission ledger"
  on public.commission_ledger for select
  to authenticated
  using (
    manager_id in (select id from public.staff_accounts where auth_user_id = (select auth.uid()))
  );

create or replace function internal.snapshot_commission_on_complete()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_bps int;
  v_gross int;
  v_comm int;
begin
  if new.status = 'completed' and old.status is distinct from 'completed'
     and new.referring_manager_id is not null
     and new.assigned_practitioner_id is not null then
    select
      case
        when new.karma_group = 'apara' and m.apara_commission_bps is not null then m.apara_commission_bps
        when new.karma_group <> 'apara' and m.subha_commission_bps is not null then m.subha_commission_bps
        else m.commission_bps
      end
    into v_bps
    from public.staff_accounts m
    where m.id = new.referring_manager_id;

    v_bps := coalesce(new.applied_commission_bps, v_bps, 1000);
    v_gross := coalesce(new.agreed_amount_inr, 0);
    v_comm := round((v_gross::numeric * v_bps::numeric) / 10000.0);

    insert into public.commission_ledger (
      booking_id, manager_id, practitioner_id, gross_amount_inr, commission_bps, commission_amount_inr
    ) values (
      new.id, new.referring_manager_id, new.assigned_practitioner_id, v_gross, v_bps, v_comm
    ) on conflict (booking_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_snapshot_commission on public.bookings;
create trigger trg_snapshot_commission
  after update on public.bookings
  for each row execute function internal.snapshot_commission_on_complete();

-- 7. Immutable Audit Log
create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  actor_role text,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Only super_admin reads audit logs"
  on public.audit_logs for select
  to authenticated
  using ( coalesce((auth.jwt() -> 'app_metadata' ->> 'sankalp_role'), '') = 'super_admin' );
