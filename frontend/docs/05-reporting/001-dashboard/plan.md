# Plan: Dashboard (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดและบันทึกการทำงาน (ตรวจไฟล์ 2026-10-16) · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- layout โซนผู้ดูแล `components/layout/AdminShell.jsx` (sidebar ซ้าย + เนื้อหาขวา) เมนูตามบทบาท `MENU_BY_ROLE`: superadmin 4 เมนู · admin 5 เมนู — ทุกหน้าหลังบ้านใช้ layout นี้
- `GET /admin/dashboard` ครั้งเดียวได้ทั้งการ์ดสรุปรายสาขาและกิจกรรมล่าสุด (`hooks/useAdminDashboard.jsx`)
- superadmin (`pages/superadmin/Dashboard/`): การ์ดสาขาละ 3 ช่อง + กิจกรรมล่าสุด
- admin (`pages/admin/Dashboard/`): การ์ด 3 ใบของสาขาตัวเอง + ตาราง "รายการจองล่าสุด" 5 แถวจาก `GET /admin/bookings` (`hooks/useLatestBookings.jsx`) · state การ์ดกับตารางแยกกัน พังส่วนหนึ่งอีกส่วนยังแสดง
- `components/admin/StatTile.jsx`, `utils/todayThai.jsx` ใช้ร่วมสองหน้า · `utils/activityLog.jsx` แปลการกระทำครบ 29 ค่า + บทบาท + รูปแบบเวลา
