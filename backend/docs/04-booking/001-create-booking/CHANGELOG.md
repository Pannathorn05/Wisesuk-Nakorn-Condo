# Changelog: Create booking (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/04-booking/001-create-booking/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-6, 7, 8 และ T-45–T-48, T-61 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/04-booking.md`

## ไม่ระบุวัน — จาก docs/TASKS.md เก่า
- ส่วน "เสร็จแล้ว": กันจองซ้อนรายวันแบบ half-open + `SELECT FOR UPDATE` + `booking_code_seq`
- Phase 1 (T-01, T-02 เก่า) ตัดสถานะ `rejected`/`completed` ออก — โค้ดมี migration `0002_booking_status_four_values.sql` และ `TestBookingStateMachine` แล้ว
