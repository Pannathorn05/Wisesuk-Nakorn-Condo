# Tasks: Room management (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-33–T-41) อยู่ที่ [backend/docs](../../../../backend/docs/03-room/002-room-management/tasks.md)
รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ
อ้างอิงหน้าจอ: prototype หน้า 47–48 ภาพ 62–64

- FE-64 · Implement · หน้ารายการห้อง + กรองประเภท + pagination · AC-52 · FE-52 · ✅ เสร็จ 2026-10-15
- FE-65 · Implement · เปลี่ยนสถานะห้องในแถว · AC-52 · FE-64 · ✅ เสร็จ 2026-10-15
- FE-66 · Implement · เพิ่มห้อง · AC-52 · FE-64 · ✅ เสร็จ 2026-10-15
- FE-67 · Implement · แก้ไขห้อง · AC-52 · FE-66 · ✅ เสร็จ 2026-10-15
- FE-68 · Implement · อัปโหลดรูปภาพห้อง · AC-52 · FE-66, FE-67 · ✅ เสร็จ 2026-10-15
- FE-69 · Implement · ลบห้อง · AC-52 · FE-64 · ✅ เสร็จ 2026-10-15
- FE-70 · Implement · Responsive + Visual QA + คืนข้อมูลทดสอบ · AC-52 · FE-64–FE-69 · ✅ เสร็จ 2026-10-15

FE-52 (AdminShell) อยู่ที่ 05-reporting/001-dashboard

## ตรวจความครบถ้วนกับ spec
- AC-52 ทุกข้อ → FE-64–FE-70 (AC เขียนย้อนจากโค้ดหลังทำเสร็จ ไม่มีช่องว่างที่รู้แล้ว)
