# Changelog: Staff management (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/01-user/004-staff-management/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-18 และ T-14, T-15 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/01-account.md`

## ระหว่าง 2026-09-22 ถึง 2026-10-15 — ลบผู้ดูแลเปลี่ยนเป็น soft delete
- 2026-09-22 หน้าเว็บบันทึกว่าโค้ดลบแถวจริง (`DELETE FROM users ...`) ไม่ตรงกับ openapi ที่เขียนว่า soft delete
- 2026-10-15 BUG-AUDIT ยืนยันว่าเป็น soft delete ตาม spec แล้ว (migration `0007_staff_soft_delete.sql`, `UPDATE users SET deleted_at`)
