# Plan: Authentication (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 6 เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Testing
- AC ที่มีคำว่า "พร้อมกัน" ต้องรันด้วย goroutine จริง: AC-3 (refresh ซ้ำ)
- AC-2 (timing) แยกออกจาก suite ปกติ — วัด median 50 ครั้ง

## ข้อมูลในโค้ด (ตรวจ 2026-10-16)
- migrations: `0004_oauth.sql` (การผูกบัญชี Google/Facebook), `0006_must_change_password.sql`, `0008_login_attempts.sql` (ตัวนับการล็อกอินผิด)
- ไม่มีที่เก็บลิงก์รีเซ็ตและระบบส่งอีเมล — ลืมรหัสผ่าน (AC-23) ตัดสินไม่ทำ 2026-10-16 · การออกแบบเดิมยังอ่านได้ใน T-20
