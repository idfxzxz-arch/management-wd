-- Migration: Monthly target planning (tgl 1-30), Calendar workspace, Self-service work notes/targets,
-- Owner target approval & evaluation warnings, Monthly/Weekly outputs, and restricted account allowlist.

alter table tasks add column if not exists target_month text;
alter table tasks add column if not exists start_date date;
alter table tasks add column if not exists work_notes text not null default '';
alter table tasks add column if not exists target_status text not null default 'Disetujui';
alter table tasks add column if not exists owner_eval_note text not null default '';
alter table tasks add column if not exists target_reviewed_at timestamptz;
alter table tasks add column if not exists target_reviewed_by text;
alter table tasks add column if not exists is_self_assigned boolean not null default false;

alter table tasks drop constraint if exists tasks_target_status_check;
alter table tasks add constraint tasks_target_status_check
  check (target_status in ('Menunggu ACC Owner', 'Disetujui', 'Perlu Evaluasi'));

update tasks
set target_month = to_char(deadline, 'YYYY-MM')
where target_month is null and deadline is not null;

update tasks
set start_date = deadline
where start_date is null and deadline is not null;

alter table weekly_reports add column if not exists report_type text not null default 'weekly';
alter table weekly_reports add column if not exists month text;

alter table weekly_reports drop constraint if exists weekly_reports_report_type_check;
alter table weekly_reports add constraint weekly_reports_report_type_check
  check (report_type in ('weekly', 'monthly'));

insert into app_settings (setting_key, setting_value, updated_at)
values (
  'target_workspace_allowed_emails',
  'dosenwildandeni@gmail.com,tegardarmawan59@gmail.com,naylarizki16@gmail.com,ayu808485@gmail.com',
  now()
)
on conflict (setting_key) do nothing;

create or replace function private.can_use_target_workspace()
returns boolean language sql stable security definer set search_path = public
as $$
  select coalesce(
    private.current_app_role() is not null
    and exists (
      select 1
      from unnest(
        string_to_array(
          lower(
            coalesce(
              (select setting_value from app_settings where setting_key = 'target_workspace_allowed_emails' limit 1),
              'dosenwildandeni@gmail.com,tegardarmawan59@gmail.com,naylarizki16@gmail.com,ayu808485@gmail.com'
            )
          ),
          ','
        )
      ) as allowed(email)
      where trim(allowed.email) = private.current_app_email()
    ),
    false
  )
$$;

drop policy if exists "management insert tasks" on tasks;
create policy "management insert tasks" on tasks for insert to authenticated
with check (
  private.is_management()
  or private.current_app_role() = 'Kepala Divisi'
  or (
    private.can_use_target_workspace()
    and assignee_id = private.current_employee_id()
    and coalesce(target_status, 'Menunggu ACC Owner') = case
      when private.current_app_role() = 'Owner' then coalesce(target_status, 'Disetujui')
      else 'Menunggu ACC Owner'
    end
  )
);

drop policy if exists "scoped update tasks" on tasks;
create policy "scoped update tasks" on tasks for update to authenticated
using (
  private.is_management()
  or (private.current_app_role() = 'Kepala Divisi' and division_id = private.current_app_division())
  or (
    private.can_use_target_workspace()
    and assignee_id = private.current_employee_id()
  )
)
with check (
  private.is_management()
  or (private.current_app_role() = 'Kepala Divisi' and division_id = private.current_app_division())
  or (
    private.can_use_target_workspace()
    and assignee_id = private.current_employee_id()
  )
);

drop policy if exists "management delete tasks" on tasks;
create policy "management delete tasks" on tasks for delete to authenticated
using (
  private.is_management()
  or (private.current_app_role() = 'Kepala Divisi' and division_id = private.current_app_division())
  or (
    private.can_use_target_workspace()
    and assignee_id = private.current_employee_id()
    and is_self_assigned = true
    and target_status <> 'Disetujui'
  )
);

drop policy if exists "owner insert settings" on app_settings;
create policy "owner insert settings" on app_settings for insert to authenticated
with check (
  private.current_app_role() in ('Owner', 'Developer')
  or (
    private.current_app_email() = 'tegardarmawan59@gmail.com'
    and setting_key = 'target_workspace_allowed_emails'
  )
);

drop policy if exists "owner update settings" on app_settings;
create policy "owner update settings" on app_settings for update to authenticated
using (
  private.current_app_role() in ('Owner', 'Developer')
  or (
    private.current_app_email() = 'tegardarmawan59@gmail.com'
    and setting_key = 'target_workspace_allowed_emails'
  )
)
with check (
  private.current_app_role() in ('Owner', 'Developer')
  or (
    private.current_app_email() = 'tegardarmawan59@gmail.com'
    and setting_key = 'target_workspace_allowed_emails'
  )
);

drop policy if exists "authenticated insert activity logs" on activity_logs;
create policy "authenticated insert activity logs" on activity_logs for insert to authenticated
with check (
  private.current_app_role() in ('Owner', 'Wakil Owner', 'Developer', 'Kepala Divisi', 'HRD')
  or private.can_use_target_workspace()
);

drop policy if exists "staff insert reports" on reports;
create policy "staff insert reports" on reports for insert to authenticated
with check (
  (
    private.current_app_role() in ('Kepala Divisi', 'Staff', 'Magang')
    or private.can_use_target_workspace()
  )
  and employee_id = private.current_employee_id()
);

drop policy if exists "staff insert weekly reports" on weekly_reports;
create policy "staff insert weekly reports" on weekly_reports for insert to authenticated
with check (
  (
    private.current_app_role() in ('Kepala Divisi', 'Staff', 'Magang')
    or private.can_use_target_workspace()
  )
  and employee_id = private.current_employee_id()
);

create or replace function private.enforce_staff_task_update()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  is_owner boolean := private.current_app_role() = 'Owner';
  is_workspace_user boolean := private.can_use_target_workspace();
begin
  -- Non-Owner cannot approve or write Owner evaluation on target plans
  if not is_owner then
    if new.target_status is distinct from old.target_status then
      if not (
        is_workspace_user
        and old.assignee_id = private.current_employee_id()
        and old.target_status in ('Menunggu ACC Owner', 'Perlu Evaluasi')
        and new.target_status = 'Menunggu ACC Owner'
      ) then
        raise exception 'Hanya Owner yang dapat ACC atau mengevaluasi target kerja.';
      end if;
    end if;

    if new.owner_eval_note is distinct from old.owner_eval_note
      or new.target_reviewed_by is distinct from old.target_reviewed_by
      or new.target_reviewed_at is distinct from old.target_reviewed_at
    then
      raise exception 'Hanya Owner yang dapat mengisi catatan evaluasi target.';
    end if;
  end if;

  if private.current_app_role() in ('Staff', 'Magang', 'HRD') then
    if old.assignee_id is distinct from private.current_employee_id()
      or new.assignee_id is distinct from old.assignee_id
      or new.division_id is distinct from old.division_id
      or new.progress > 95
      or coalesce(new.status, '') not in ('Belum Mulai', 'Proses', 'Terlambat', 'Menunggu Review', 'Revisi Dikirim Ulang')
      or coalesce(new.approval, '') not in ('Draft', 'Menunggu', 'Menunggu Review', 'Revisi')
    then
      raise exception 'Staf hanya dapat memperbarui tugas miliknya sendiri.';
    end if;

    if is_workspace_user then
      -- Allowed workspace staff can edit target fields while pending/evaluation, and work_notes anytime.
      if old.target_status = 'Disetujui' and (
        new.title is distinct from old.title
        or new.description is distinct from old.description
        or new.target is distinct from old.target
        or new.deadline is distinct from old.deadline
        or new.start_date is distinct from old.start_date
        or new.target_month is distinct from old.target_month
        or new.priority is distinct from old.priority
      ) then
        raise exception 'Target yang sudah di-ACC Owner tidak dapat diubah. Tambahkan target baru jika ada tambahan.';
      end if;
    else
      if new.title is distinct from old.title
        or new.description is distinct from old.description
        or new.deadline is distinct from old.deadline
        or new.assigned_by is distinct from old.assigned_by
        or new.assigned_by_name is distinct from old.assigned_by_name
      then
        raise exception 'Staf hanya dapat memperbarui progres dan pengumpulan tugas miliknya.';
      end if;
    end if;
  end if;

  return new;
end;
$$;

grant execute on function private.can_use_target_workspace() to authenticated;
