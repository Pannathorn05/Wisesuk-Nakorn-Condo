# Plan: Staff management (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 4 และ `AGENTS.md` เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Schema ที่ spec บังคับ
- `users.email` unique ทั้งตาราง ไม่สนใจ `deleted_at` (AC-18)
- 1 สาขามี Admin ได้คนเดียว และทั้งระบบมี Super Admin ได้คนเดียว — บังคับด้วย unique index ที่ DB (migration `0005_admin_branch_rules.sql`)
- ลบผู้ดูแลเป็น soft delete: ปักธง `deleted_at` และปิดบัญชี แถวยังอยู่ใน DB (migration `0007_staff_soft_delete.sql`, `account/repository.go` `DeleteAdmin`)
