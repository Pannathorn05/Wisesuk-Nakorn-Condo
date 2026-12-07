# Plan: Create booking (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 1, 4, 6 และ 7 เมื่อ 2026-10-16 · ข้อความเดิมไม่ได้แก้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## ความสามารถของ PostgreSQL ที่ใช้
| เรื่อง | วิธีที่ใช้ |
|---|---|
| ล็อกแถวห้อง (AC-8) | `SELECT ... FOR UPDATE` ใน transaction |
| รหัสจองรันเลข (AC-8) | `SEQUENCE` (`booking_code_seq`) |
| ยอดเงิน (AC-6) | `NUMERIC` |

## Schema ที่ spec บังคับ
- สถานะการจองมี 4 ค่าเท่านั้น บังคับด้วย CHECK — **ไม่มี `rejected`** (migration `0002_booking_status_four_values.sql`)
- unique index กันจองซ้อน: ห้ามมีใบสถานะ `pending_payment`/`awaiting_review`/`approved` ซ้ำต่อห้อง สำหรับรายเดือน (AC-8) — ⚠ ยังไม่มีในโค้ด (T-46)
- T-46 จะเพิ่ม exclusion constraint บนช่วงวันที่ของใบรายวันด้วย (ต้องเปิด `btree_gist`) · กฎ "ใบรายเดือนกันใบรายวัน" ยังบังคับที่โปรแกรม (ล็อกห้อง)

## Testing
- AC ที่มีคำว่า "พร้อมกัน" ต้องรันด้วย goroutine จริง: AC-8 (จองห้องเดียวกัน + 100 รหัสไม่ซ้ำ)

## แผนเดิม
- M4: สร้างการจองรายวัน/รายเดือน + กันจองซ้อน + รหัสจอง — ปิด AC-6, 7, 8
