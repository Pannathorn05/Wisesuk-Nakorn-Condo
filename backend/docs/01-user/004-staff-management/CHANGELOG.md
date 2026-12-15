# Changelog: Staff management (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/01-user/004-staff-management/CHANGELOG.md)

## 2026-12-15 — `admin.unassign` บอกว่าใครถูกปลด (AC-53, คำขอจากทีมหน้าเว็บ)
- detail เพิ่ม `email` และ `name` ของผู้ดูแลที่ถูกปลด (เดิมมีแค่ `from_branch_id`, `reason`) · รายการเก่าที่บันทึกไปแล้วไม่ถูกเติมย้อนหลัง
- เทส: `TestUnassignActivityDetail` แดงก่อนแก้แล้วเขียว

## 2026-12-08 — คำนำหน้าชื่อของผู้ดูแล (AC-18)
- เพิ่มผู้ดูแลบังคับ `name_prefix` · แก้ผู้ดูแลไม่ส่ง = คงเดิม · รายละเอียดดู [CHANGELOG ของ authentication](../002-authentication/CHANGELOG.md)

## 2026-10-22 — T-78, T-79: ผู้ดูแลไม่มีสาขาได้ + แทนที่ผู้ดูแลเดิม (AC-53)
- migration `0009_admin_unassigned.sql`: แทน CHECK `admin_requires_branch` ด้วย `users_branch_only_for_admin`
- `PUT /superadmin/staff/{id}` ไม่ส่งหรือส่ง `branch_id` เป็น null = ปลดสาขา + เพิกถอน refresh token
- `replace_current_admin` ใน POST/PUT: ปลดคนเดิม (ล็อกแถวด้วย `FOR UPDATE`) แล้วใส่คนใหม่ใน transaction เดียว · ไม่ส่งธง → 422 บอกชื่อคนที่ดูแลอยู่
- ล็อกอิน (รหัสผ่านและ OAuth) ของ admin ที่ไม่มีสาขา → 403 `account_disabled` · หมุน refresh token → 401
- activity log `admin.update` เพิ่ม `from_branch_id`/`to_branch_id` · เพิ่ม `admin.unassign`
- เทส: `account/staff_unassign_test.go` 10 เทส แดงก่อน implement แล้วเขียว · ALL เขียว (รันโดยไม่มี `-race` เพราะเครื่องนี้ไม่ได้เปิด cgo) · CHECK สะอาด

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-18 และ T-14, T-15 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/01-account.md`

## ระหว่าง 2026-09-22 ถึง 2026-10-15 — ลบผู้ดูแลเปลี่ยนเป็น soft delete
- 2026-09-22 หน้าเว็บบันทึกว่าโค้ดลบแถวจริง (`DELETE FROM users ...`) ไม่ตรงกับ openapi ที่เขียนว่า soft delete
- 2026-10-15 BUG-AUDIT ยืนยันว่าเป็น soft delete ตาม spec แล้ว (migration `0007_staff_soft_delete.sql`, `UPDATE users SET deleted_at`)
