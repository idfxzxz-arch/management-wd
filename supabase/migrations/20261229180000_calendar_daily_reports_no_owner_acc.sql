-- Migration: Allow target workspace users to save, edit, and delete daily reports in the calendar
-- without requiring Owner approval (ACC Owner).

alter table tasks alter column target_status set default 'Disetujui';

drop policy if exists "management insert tasks" on tasks;
create policy "management insert tasks" on tasks for insert to authenticated
with check (
  private.is_management()
  or private.current_app_role() = 'Kepala Divisi'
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
  )
);

create or replace function private.enforce_staff_task_update()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  is_owner boolean := private.current_app_role() = 'Owner';
  is_workspace_user boolean := private.can_use_target_workspace();
begin
  if not is_owner and not is_workspace_user then
    if new.target_status is distinct from old.target_status then
      raise exception 'Hanya Owner yang dapat ACC atau mengevaluasi target kerja.';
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

    if not is_workspace_user then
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
