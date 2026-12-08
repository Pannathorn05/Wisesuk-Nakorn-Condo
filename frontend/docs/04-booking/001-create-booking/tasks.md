# Tasks: Create booking (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-45–T-48, T-61) อยู่ที่ [backend/docs](../../../../backend/docs/04-booking/001-create-booking/tasks.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด
อ้างอิงหน้าจอ: prototype หน้า 28–35 ภาพ 39–46 · รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

- FE-91 · Implement · API + route + โครงหน้า · AC-45 · FE-16, FE-81 · ✅ เสร็จ 2026-12-08
- FE-92 · Implement · ฟอร์มจองรายวัน (ภาพ 39) · AC-45 · FE-91 · ✅ เสร็จ 2026-12-08
- FE-93 · Implement · ฟอร์มจองรายเดือน (ภาพ 43) · AC-45 · FE-91 · ✅ เสร็จ 2026-12-08
- FE-94 · Implement · หน้าชำระเงิน / อัปโหลดสลิป (ภาพ 40, 44) · AC-46 · FE-91 · ✅ เสร็จ 2026-12-08 · เป็นของ [005-my-bookings](../005-my-bookings/tasks.md)
- FE-95 · Implement · modal ยืนยัน + ส่งสลิป + modal สำเร็จ · AC-46 · FE-94 · ✅ เสร็จ 2026-12-08 · เป็นของ 005-my-bookings
- FE-96 · Implement · ปุ่ม "แจ้งชำระเงิน" ในหน้าประวัติการจอง · AC-46 · FE-87, FE-94 · ✅ เสร็จ 2026-12-08 · เป็นของ 005-my-bookings
- FE-97 · Implement · Responsive + Visual QA + เอกสาร + คืนข้อมูลทดสอบ · AC-45, AC-46 · FE-91–FE-96 · ⚠ โค้ดเสร็จ 2026-12-08 ยังไม่ได้ตรวจในเบราว์เซอร์และยังไม่ได้จองจริง

## ยังไม่มี task
- หน้ารายละเอียดห้อง `/rooms/:id` (AC-45 ข้อแรก) — ดู [backlog](backlog.md)

## ตรวจความครบถ้วนกับ spec
- AC-45 ข้อจอง รายวัน รายเดือน ฟอร์ม สร้างใบ → FE-91–FE-93
- AC-45 [ยังไม่ implement] หน้ารายละเอียดห้อง → ยังไม่มี task
