# Plan: Activity log (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 4 และ 7 เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Schema ที่ spec บังคับ
- `activity_logs.actor_id` เป็น nullable รองรับ `booking.auto_expire` ที่ผู้ทำเป็น system (AC-13) — มีแล้วใน `0001_init.sql` · `actor_role` ยังไม่มีค่า "ระบบ" (ดู 04-booking/004-booking-expiry)

## แผนเดิม
- M7 (32 การกระทำตั้งแต่ 2026-10-22): activity log 29 การกระทำ + แดชบอร์ด + จัดการบัญชีผู้ดูแล — ปิด AC-13, 18 (แผนเดิมเขียน 23 · แก้ตามโค้ด 2026-10-16)

## Schema ที่เพิ่ม 2026-10-22 (`0010_activity_log_detail.sql`)
- `user_agent` (≤ 512) และ `request_id` (≤ 128) บังคับความยาวด้วย CHECK เพราะมาจาก header ที่ client เขียนเองได้
- `actor_role` nullable แต่ CHECK `activity_logs_role_required` ยอมให้ว่างได้เฉพาะ `auth.login_failed`

## โครงที่ใช้อยู่
- บันทึกผ่าน `internal/shared/audit` · บันทึกไม่สำเร็จไม่ทำให้ธุรกรรมหลักล้ม
- `user_agent` / `request_id` ไม่ผ่านพารามิเตอร์ service: `middleware.RequestID` ฝาก `RequestMeta` ไว้ใน context ของคำขอ แล้ว `Recorder.Record` อ่านเอง
- ค่าก่อน/หลังแก้ใช้ `audit.Changes(before, after)` · แต่ละ module มี `xxxFields()` บอกว่าเทียบฟิลด์ไหน (ห้ามใส่ฟิลด์รหัสผ่าน)
- IP เชื่อ header เฉพาะเมื่อมาจาก proxy ที่ตั้งไว้ (`internal/middleware`, เทส `clientip_test.go`)
- ช่องทางดู: `GET /admin/activity-logs` · admin เห็นเฉพาะสาขาตัวเอง
