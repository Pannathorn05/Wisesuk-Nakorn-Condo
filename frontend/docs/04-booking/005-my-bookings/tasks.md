# Tasks: My bookings (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · feature นี้มีแค่ฝั่งหน้าเว็บ

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด
อ้างอิงหน้าจอ: prototype หน้า 19 ภาพ 27 (ประวัติการจอง) · หน้า 29–35 ภาพ 40–42, 44–46 (แจ้งชำระ)

- FE-86 · Refactor · ย้าย `BookingCard` ไปส่วนกลาง · AC-46 · FE-61 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-87 · Implement · หน้า `/bookings` รายการ + แบ่งหน้า · AC-46 · FE-82, FE-86 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-88 · Implement · สถานะ "ปฏิเสธ" + เหตุผล · AC-46 · FE-87 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-89 · Implement · อาคาร / ชั้น ของใบรายเดือน · AC-46 · FE-87 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-90 · Implement · Responsive + Visual QA + เอกสาร · AC-46 · FE-86–FE-89 · ⚠ โค้ดเสร็จ 2026-12-08 ยังไม่ได้ตรวจในเบราว์เซอร์และยังไม่ได้เทสกับใบจองจริง · [FRONTEND](tasks/FRONTEND.md)
- FE-94–FE-96 · แจ้งชำระ / อัปโหลดสลิป / ปุ่มแจ้งชำระ · AC-46 · ✅ เสร็จ 2026-12-08 · รายละเอียดอยู่ที่ [001-create-booking](../001-create-booking/tasks.md) เพราะต้นฉบับแตกงานพร้อมหน้าจอง

## ยังไม่มี task
- ปุ่มยกเลิกใบรอชำระ · หน้ารายละเอียดใบจอง `/bookings/:id` — ดู [backlog](backlog.md)

## ตรวจความครบถ้วนกับ spec
- AC-46 ข้อรายการ แบ่งหน้า ปฏิเสธ อาคาร/ชั้น → FE-86–FE-90
- AC-46 ข้อแจ้งชำระ → FE-94–FE-96
- AC-46 [ยังไม่ implement] ยกเลิก · รายละเอียดรายใบ → ยังไม่มี task
