-- EVERYDAY initial schema
-- Run this file in the Supabase SQL editor, or with `supabase db push`.
-- Every user-owned table has row-level security enabled.

create extension if not exists pgcrypto;

-- ── Shared helpers ────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ── Plans (source of truth for prices and limits) ─────────────────────────────
create table if not exists public.plans (
  id text primary key check (id in ('free', 'pro', 'business', 'enterprise')),
  name text not null,
  description text,
  price_monthly_usd numeric(12, 2),
  price_yearly_usd numeric(12, 2),
  contact_sales boolean not null default false,
  popular boolean not null default false,
  limits jsonb not null default '{}'::jsonb,
  features text[] not null default '{}'::text[],
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists plans_set_updated_at on public.plans;
create trigger plans_set_updated_at before update on public.plans
for each row execute function public.set_updated_at();

-- ── Profiles ──────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  plan text not null default 'free' check (plan in ('free', 'pro', 'business', 'enterprise')),
  ai_credits integer not null default 5 check (ai_credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

-- Creates a profile for each new auth user. Admin access is granted by
-- ADMIN_EMAILS on the server or by setting profiles.role = 'admin'.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ── Tool registry mirror ──────────────────────────────────────────────────────
create table if not exists public.tools (
  slug text primary key,
  name text not null,
  description text,
  category text not null,
  icon text,
  engine text not null default 'browser' check (engine in ('browser', 'ai', 'server')),
  min_plan text not null default 'free' check (min_plan in ('free', 'pro', 'business', 'enterprise')),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists tools_set_updated_at on public.tools;
create trigger tools_set_updated_at before update on public.tools
for each row execute function public.set_updated_at();

-- ── Workspaces ────────────────────────────────────────────────────────────────
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'My workspace',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists workspaces_set_updated_at on public.workspaces;
create trigger workspaces_set_updated_at before update on public.workspaces
for each row execute function public.set_updated_at();

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'viewer' check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ── Personal data ─────────────────────────────────────────────────────────────
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tool_slug text not null,
  created_at timestamptz not null default now(),
  unique (user_id, tool_slug)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workspace_id uuid references public.workspaces (id) on delete set null,
  title text not null default '',
  content text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists notes_set_updated_at on public.notes;
create trigger notes_set_updated_at before update on public.notes
for each row execute function public.set_updated_at();

create table if not exists public.saved_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workspace_id uuid references public.workspaces (id) on delete set null,
  tool_slug text,
  title text not null default '',
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists saved_projects_set_updated_at on public.saved_projects;
create trigger saved_projects_set_updated_at before update on public.saved_projects
for each row execute function public.set_updated_at();

create table if not exists public.saved_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workspace_id uuid references public.workspaces (id) on delete set null,
  name text not null,
  storage_path text not null,
  mime_type text,
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  tool_slug text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ── Billing ───────────────────────────────────────────────────────────────────
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business', 'enterprise')),
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions
for each row execute function public.set_updated_at();

create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  provider text not null default 'stripe',
  provider_payment_id text not null unique,
  amount_cents integer not null default 0,
  currency text not null default 'usd',
  status text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_events (
  id text primary key,
  provider text not null default 'stripe',
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.usage_records (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null default 'ai' check (kind in ('ai', 'tool', 'storage', 'workflow')),
  tool_slug text,
  tokens integer not null default 0 check (tokens >= 0),
  credits integer not null default 0 check (credits >= 0),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.credit_ledger (
  id bigserial primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  delta integer not null,
  balance_after integer not null,
  reason text not null,
  tokens integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── AI ────────────────────────────────────────────────────────────────────────
create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'New chat',
  model text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists ai_conversations_set_updated_at on public.ai_conversations;
create trigger ai_conversations_set_updated_at before update on public.ai_conversations
for each row execute function public.set_updated_at();

create table if not exists public.ai_messages (
  id bigserial primary key,
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  tokens integer not null default 0,
  created_at timestamptz not null default now()
);

-- ── Workflows ─────────────────────────────────────────────────────────────────
create table if not exists public.workflows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workspace_id uuid references public.workspaces (id) on delete set null,
  name text not null default 'Untitled workflow',
  description text,
  definition jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists workflows_set_updated_at on public.workflows;
create trigger workflows_set_updated_at before update on public.workflows
for each row execute function public.set_updated_at();

create table if not exists public.workflow_nodes (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references public.workflows (id) on delete cascade,
  type text not null,
  label text,
  config jsonb not null default '{}'::jsonb,
  position_x numeric not null default 0,
  position_y numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.workflow_executions (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references public.workflows (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'running', 'succeeded', 'failed', 'cancelled')),
  input jsonb not null default '{}'::jsonb,
  output jsonb,
  error text,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

-- ── Notifications and audit ──────────────────────────────────────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  body text,
  href text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id bigserial primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
create index if not exists favorites_user_idx on public.favorites (user_id);
create index if not exists notes_user_idx on public.notes (user_id, updated_at desc);
create index if not exists saved_projects_user_idx on public.saved_projects (user_id, updated_at desc);
create index if not exists saved_files_user_idx on public.saved_files (user_id, created_at desc);
create index if not exists activity_logs_user_idx on public.activity_logs (user_id, created_at desc);
create index if not exists usage_records_user_idx on public.usage_records (user_id, created_at desc);
create index if not exists credit_ledger_user_idx on public.credit_ledger (user_id, created_at desc);
create index if not exists ai_conversations_user_idx on public.ai_conversations (user_id, updated_at desc);
create index if not exists ai_messages_conversation_idx on public.ai_messages (conversation_id, created_at);
create index if not exists subscriptions_customer_idx on public.subscriptions (stripe_customer_id);
create index if not exists payment_records_user_idx on public.payment_records (user_id, created_at desc);
create index if not exists workflows_user_idx on public.workflows (user_id);
create index if not exists workflow_nodes_workflow_idx on public.workflow_nodes (workflow_id);
create index if not exists workflow_executions_workflow_idx on public.workflow_executions (workflow_id, started_at desc);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs (created_at desc);

-- ── Credit consumption (atomic, server only) ──────────────────────────────────
create or replace function public.consume_ai_credits(
  p_user_id uuid,
  p_amount integer,
  p_reason text,
  p_tokens integer default 0
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  if p_amount is null or p_amount < 1 or p_amount > 100000 then
    raise exception 'invalid_credit_amount';
  end if;

  update public.profiles
     set ai_credits = ai_credits - p_amount,
         updated_at = now()
   where id = p_user_id
     and ai_credits >= p_amount
  returning ai_credits into v_balance;

  if v_balance is null then
    raise exception 'insufficient_credits';
  end if;

  insert into public.credit_ledger (user_id, delta, balance_after, reason, tokens)
  values (p_user_id, -p_amount, v_balance, p_reason, greatest(p_tokens, 0));

  insert into public.usage_records (user_id, kind, tool_slug, tokens, credits, metadata)
  values (p_user_id, 'ai', p_reason, greatest(p_tokens, 0), p_amount, '{}'::jsonb);

  return v_balance;
end;
$$;

revoke all on function public.consume_ai_credits(uuid, integer, text, integer) from public;
grant execute on function public.consume_ai_credits(uuid, integer, text, integer) to service_role;

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.tools enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.favorites enable row level security;
alter table public.notes enable row level security;
alter table public.saved_projects enable row level security;
alter table public.saved_files enable row level security;
alter table public.activity_logs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payment_records enable row level security;
alter table public.payment_events enable row level security;
alter table public.usage_records enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.workflows enable row level security;
alter table public.workflow_nodes enable row level security;
alter table public.workflow_executions enable row level security;
alter table public.notifications enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Public catalog data
create policy "Plans are readable by everyone" on public.plans
  for select using (active = true or public.is_admin());
create policy "Admins manage plans" on public.plans
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Tools are readable by everyone" on public.tools
  for select using (active = true or public.is_admin());
create policy "Admins manage tools" on public.tools
  for all using (public.is_admin()) with check (public.is_admin());

-- Profiles
create policy "Users read their own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id and role = 'user');
create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Workspaces
create policy "Owners manage workspaces" on public.workspaces
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Members read workspaces" on public.workspaces
  for select using (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = id and m.user_id = auth.uid()
    )
  );

create policy "Members read membership" on public.workspace_members
  for select using (user_id = auth.uid() or exists (
    select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
  ));
create policy "Owners manage membership" on public.workspace_members
  for all using (exists (
    select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
  )) with check (exists (
    select 1 from public.workspaces w where w.id = workspace_id and w.owner_id = auth.uid()
  ));

-- Simple user-owned tables
create policy "Users manage their favorites" on public.favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their notes" on public.notes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their projects" on public.saved_projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their files" on public.saved_files
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users read their activity" on public.activity_logs
  for select using (auth.uid() = user_id);
create policy "Users create their activity" on public.activity_logs
  for insert with check (auth.uid() = user_id);

create policy "Users read their usage" on public.usage_records
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Users read their ledger" on public.credit_ledger
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Users read their subscription" on public.subscriptions
  for select using (auth.uid() = user_id or public.is_admin());
-- Writes come from the Stripe webhook with the service role.

create policy "Users read their payments" on public.payment_records
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Admins read payment events" on public.payment_events
  for select using (public.is_admin());

-- AI conversations
create policy "Users manage their conversations" on public.ai_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their messages" on public.ai_messages
  for all using (
    exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

-- Workflows
create policy "Users manage their workflows" on public.workflows
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their workflow nodes" on public.workflow_nodes
  for all using (
    exists (select 1 from public.workflows w where w.id = workflow_id and w.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.workflows w where w.id = workflow_id and w.user_id = auth.uid())
  );

create policy "Users manage their executions" on public.workflow_executions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage their notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Admins read audit logs" on public.admin_audit_logs
  for select using (public.is_admin());
create policy "Admins insert audit logs" on public.admin_audit_logs
  for insert with check (public.is_admin());
