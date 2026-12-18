# Plan: Staff management (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 4 และ `AGENTS.md` เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Schema ที่ spec บังคับ
- `users.email` unique ทั้งตาราง ไม่สนใจ `deleted_at` (AC-18)
- 1 สาขามี Admin ได้คนเดียว และทั้งระบบมี Super Admin ได้คนเดียว — บังคับด้วย unique index ที่ DB (migration `0005_admin_branch_rules.sql`)
- Admin ผูกได้ไม่เกิน 1 สาขา (ไม่มีสาขาได้) · member/superadmin ห้ามมีสาขา — CHECK `role = 'admin' OR branch_id IS NULL` (`users_branch_only_for_admin` ใน migration `0009_admin_unassigned.sql` แทน `admin_requires_branch` เดิม, AC-53)
- แทนที่ผู้ดูแลเดิม (`replace_current_admin`): ใน `TxManager` เดียวกัน ล็อกแถว admin ปัจจุบันของสาขาด้วย `SELECT … FOR UPDATE` → ตั้ง `branch_id = NULL` → สร้าง/ย้ายคนใหม่ · `uq_admin_per_branch` ยังเป็นด่านสุดท้ายถ้ามีคำขอแข่งกัน (ได้ 422)
- admin ที่ไม่มีสาขา: ล็อกอิน (รหัสผ่านและ OAuth) ได้ 403 `account_disabled` · หมุน refresh token ได้ 401 · middleware ตอบ 401 อยู่แล้ว (`middleware.go` เช็ค `BranchID == nil`) · ตรวจรวมที่ `usable()` ใน `account/service.go`
- activity log: `admin.update` เก็บ `from_branch_id`/`to_branch_id` (ไม่มีสาขา = ค่าว่าง) · คนที่ถูกปลดเพราะการแทนที่ได้ `admin.unassign` (`email`, `name`, `from_branch_id`, `reason: replaced`)
- ลบผู้ดูแลเป็น soft delete: ปักธง `deleted_at` และปิดบัญชี แถวยังอยู่ใน DB (migration `0007_staff_soft_delete.sql`, `account/repository.go` `DeleteAdmin`)
