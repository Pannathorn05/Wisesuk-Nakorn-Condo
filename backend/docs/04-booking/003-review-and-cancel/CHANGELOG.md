# Changelog: Review and cancel (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/04-booking/003-review-and-cancel/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-10, 11, 20 และ T-53, T-54, T-57–T-60, T-63 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/04-booking.md`

## ไม่ระบุวัน — state machine 4 สถานะ (จาก docs/TASKS.md เก่า Phase 1)
- ปฏิเสธแล้วใบกลับเป็นรอชำระเงินโดยห้องยังถูกล็อก · มีเทส `TestBookingStateMachine` ใน `booking/statemachine_test.go`
