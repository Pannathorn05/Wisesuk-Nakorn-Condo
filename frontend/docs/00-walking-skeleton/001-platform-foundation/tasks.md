# Tasks: Platform foundation (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-01–T-06, T-72–T-77) อยู่ที่ [backend/docs](../../../../backend/docs/00-walking-skeleton/001-platform-foundation/tasks.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- FE-00 · Implement · API client พื้นฐาน · AC-30 · — · ✅ เสร็จ · [API_CLIENT](tasks/API_CLIENT.md)
- FE-01 · Implement · Layout: Header + Footer · AC-31, AC-42 · FE-00 · ✅ เสร็จ (มีงานค้างใน backlog) · [FRONTEND](tasks/FRONTEND.md)

ยังไม่มี task ที่เปิดอยู่ · ของกลางที่มีอยู่แล้วดู [DESIGN_SYSTEM](tasks/DESIGN_SYSTEM.md) · มาตรฐานทุกหน้าดู [FRONTEND_HARDENING](tasks/FRONTEND_HARDENING.md)

## ตรวจความครบถ้วนกับ spec
- AC-30 [ช่องว่าง] ไม่ต่ออายุการล็อกอิน → AC-43 (01-user/002-authentication)
- AC-31 [ช่องว่าง] ไม่มีหน้ารับผล Google/Facebook → AC-44 (01-user/002-authentication) · หน้าใบจองที่แจ้งเตือนลิงก์ไป → AC-46 (04-booking/005-my-bookings)
- AC-31 รายการหน้าทั้งหมด → spec แก้ตาม `routes/AppRoutes.jsx` เมื่อ 2026-10-16
