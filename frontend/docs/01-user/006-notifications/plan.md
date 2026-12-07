# Plan: Notifications (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดที่ทำแล้ว 2026-10-15 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- กระดิ่งอยู่ที่ `front-office/layout/NotificationBell.jsx` เรียก API ผ่าน `api/meApi.jsx` (`GET /me/notifications`, `POST /me/notifications/read`)
- เปิดกล่องแล้วอ่านทั้งหมด (`POST /me/notifications/read {}`) เพราะรหัสแจ้งเตือนจากระบบหลังบ้านขึ้นต้น `usr-` ส่งกลับไปอ่านทีละรายการได้ 400 — เปลี่ยนเป็นอ่านทีละรายการได้หลังระบบหลังบ้านทำ T-09, T-10
- ลิงก์ของแจ้งเตือน (`link` เช่น `/bookings/bkg-001`) ต้องรอหน้าการจองของฉัน (AC-46, 04-booking/005-my-bookings)
