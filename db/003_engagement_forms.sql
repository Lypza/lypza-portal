-- LYPZA client portal, phase 3: owner-only engagement forms.
-- Every delivery-kit document is a fillable form. Only an operator at aal2 (portal.is_operator())
-- reads or writes form records or the vault-mirror bucket. Clients never see a form record; they see a
-- finished document only after the operator shares it, which copies the PDF into portal-documents and
-- adds a portal.documents row (the existing, audited download path).

alter table portal.engagements
  add column if not exists vault_code text
  check (vault_code ~ '^[A-Za-z0-9][A-Za-z0-9_.-]{2,79}$');

create table if not exists portal.form_records (
  id uuid primary key default gen_random_uuid(),
  engagement_id uuid not null references portal.engagements(id) on delete cascade,
  form_key text not null check (form_key ~ '^[a-z][a-z0-9_]{1,30}$'),
  title text not null check (char_length(title) between 1 and 200),
  version text not null default '1.0' check (version ~ '^[0-9]{1,3}\.[0-9]{1,3}$'),
  status text not null default 'draft' check (status in ('draft', 'final')),
  data jsonb not null default '{}'::jsonb check (pg_column_size(data) < 262144),
  file_path text check (file_path is null or char_length(file_path) <= 400),
  finalized_at timestamptz,
  shared_document_id uuid references portal.documents(id) on delete set null,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists form_records_engagement on portal.form_records (engagement_id, form_key);

create or replace function portal.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists form_records_touch on portal.form_records;
create trigger form_records_touch before update on portal.form_records
  for each row execute function portal.touch_updated_at();

alter table portal.form_records enable row level security;

drop policy if exists form_records_operator on portal.form_records;
create policy form_records_operator on portal.form_records for all to authenticated
  using ((select portal.is_operator())) with check ((select portal.is_operator()));

grant select, insert, update, delete on portal.form_records to authenticated;

-- Private bucket that mirrors the vault folder structure: <vault_code>/<folder>/<file>.pdf and a .json
-- copy of the form data beside it. The Mac pulls it into the vault (tools/vault-pull.mjs).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vault-mirror', 'vault-mirror', false, 26214400, array['application/pdf', 'application/json'])
on conflict (id) do nothing;

drop policy if exists vault_mirror_operator on storage.objects;
create policy vault_mirror_operator on storage.objects for all to authenticated
  using (bucket_id = 'vault-mirror' and (select portal.is_operator()))
  with check (bucket_id = 'vault-mirror' and (select portal.is_operator()));
