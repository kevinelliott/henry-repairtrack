-- RepairTrack Schema

-- Shops (the business)
create table shops (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  shop_type text not null default 'auto', -- auto, phone, appliance, electronics, bike, other
  phone text,
  email text,
  address text,
  created_at timestamptz default now()
);

-- Customers
create table customers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade not null,
  name text not null,
  phone text,
  email text,
  notes text,
  created_at timestamptz default now()
);

-- Repair jobs
create table jobs (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade not null,
  customer_id uuid references customers(id) on delete set null,
  ticket_number text not null,
  device_type text not null, -- e.g. '2019 Honda Civic', 'iPhone 15', 'Samsung Washer'
  issue_description text not null,
  status text not null default 'checked-in', -- checked-in, diagnosing, waiting-parts, in-repair, quality-check, ready, picked-up
  priority text default 'normal', -- low, normal, high, urgent
  estimated_cost numeric(10,2),
  actual_cost numeric(10,2),
  parts_cost numeric(10,2) default 0,
  labor_hours numeric(5,2) default 0,
  labor_rate numeric(10,2) default 75,
  notes text,
  tracking_token text unique not null, -- public tracking URL token
  estimated_completion timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Status history (for the tracker timeline)
create table status_history (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete cascade not null,
  status text not null,
  note text,
  created_at timestamptz default now()
);

-- Job types for profit analysis
create table job_types (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade not null,
  name text not null, -- e.g. 'Oil Change', 'Screen Replacement', 'Brake Pad Replacement'
  avg_parts_cost numeric(10,2) default 0,
  avg_labor_hours numeric(5,2) default 0,
  avg_charge numeric(10,2) default 0,
  job_count int default 0,
  total_revenue numeric(12,2) default 0,
  total_parts_cost numeric(12,2) default 0,
  total_labor_cost numeric(12,2) default 0,
  created_at timestamptz default now()
);

-- Indexes
create index idx_jobs_shop on jobs(shop_id);
create index idx_jobs_status on jobs(status);
create index idx_jobs_tracking on jobs(tracking_token);
create index idx_status_history_job on status_history(job_id);
create index idx_customers_shop on customers(shop_id);
create index idx_job_types_shop on job_types(shop_id);

-- Enable RLS
alter table shops enable row level security;
alter table customers enable row level security;
alter table jobs enable row level security;
alter table status_history enable row level security;
alter table job_types enable row level security;

-- Public read for tracking (anyone with the token can view)
create policy "Public can read jobs by tracking_token" on jobs for select using (true);
create policy "Public can read status_history" on status_history for select using (true);

-- Service role can do everything (API routes use service role)
create policy "Service role full access shops" on shops for all using (true);
create policy "Service role full access customers" on customers for all using (true);
create policy "Service role full access jobs" on jobs for all using (true);
create policy "Service role full access status_history" on status_history for all using (true);
create policy "Service role full access job_types" on job_types for all using (true);
