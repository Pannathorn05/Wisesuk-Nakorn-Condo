# Changelog: Room management (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/03-room/002-room-management/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-19, AC-14 ย้ายมาจาก `docs/SPEC.md` · T-33–T-41 ย้ายมาจาก `docs/Task-BE/03-room.md`

## ไม่ระบุวัน — ห้องจัดการด้วย soft delete (จาก docs/TASKS.md เก่า Phase 6)
- TASKS.md เก่า T-12 วางแผนเพิ่ม `deleted_at` + partial unique index · โค้ดปัจจุบันลบด้วย `is_active = false` และ unique เต็มตาราง (ดู [plan](plan.md)) — ไม่มีบันทึกวันที่เปลี่ยน
