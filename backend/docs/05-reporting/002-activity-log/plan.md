# Plan: Activity log (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 4 และ 7 เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Schema ที่ spec บังคับ
- `activity_logs.actor_id` เป็น nullable รองรับ `booking.auto_expire` ที่ผู้ทำเป็น system (AC-13) — มีแล้วใน `0001_init.sql` · `actor_role` ยังไม่มีค่า "ระบบ" (ดู 04-booking/004-booking-expiry)

## แผนเดิม
- M7: activity log 29 การกระทำ + แดชบอร์ด + จัดการบัญชีผู้ดูแล — ปิด AC-13, 18 (แผนเดิมเขียน 23 · แก้ตามโค้ด 2026-10-16)

## โครงที่ใช้อยู่
- บันทึกผ่าน `internal/shared/audit` · บันทึกไม่สำเร็จไม่ทำให้ธุรกรรมหลักล้ม
- IP เชื่อ header เฉพาะเมื่อมาจาก proxy ที่ตั้งไว้ (`internal/middleware`, เทส `clientip_test.go`)
- ช่องทางดู: `GET /admin/activity-logs` · admin เห็นเฉพาะสาขาตัวเอง
