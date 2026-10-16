# Tasks: Room search (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-32, T-42, T-43) อยู่ที่ [backend/docs](../../../../backend/docs/03-room/001-room-search/tasks.md)
รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ
อ้างอิงหน้าจอ: prototype หน้า 9–12 ภาพ 13–17

- FE-14 · Implement · Filter bar (สาขา/ประเภท/วันที่) · AC-34 · FE-00 · ✅ เสร็จ 2026-08-15 (ตัวกรองวันที่เปลี่ยนภายหลัง ดู plan)
- FE-15 · Implement · เชื่อมผลการค้นหาจริง + การ์ดผลลัพธ์ · AC-34 · FE-14 · ✅ เสร็จ 2026-08-15 (ป้ายบนการ์ดเปลี่ยนภายหลัง ดู plan)
- FE-16 · Implement · Modal ข้อจำกัด Guest ตอนกด "จองเลย" · AC-34 · FE-15 · ✅ เสร็จ 2026-08-15
- FE-17 · Implement · Pagination · AC-34 · FE-15 · ✅ เสร็จ 2026-08-15
- FE-18 · Implement · Responsive + Visual QA · AC-34 · FE-14–FE-17 · ✅ เสร็จ 2026-08-15

## ตรวจความครบถ้วนกับ spec (ตรวจโค้ด 2026-10-16)
- AC-34 ข้อวันที่และป้ายบนการ์ด → spec แก้ตามโค้ด 2026-10-16 (`DateFilterDropdown.jsx`, `roomChips.jsx`)
- AC-34 [ช่องว่าง] เลือกวันออกเท่ากับวันเข้าได้ → ตรวจโค้ด 2026-10-16 ยังเลือกได้ (`key >= from`) ยังไม่มี task (backlog)
- AC-34 ข้อ "ล็อกอินแล้ว → หน้ารายละเอียดห้องที่ยังกำลังพัฒนา" → ยังเป็นแบบนั้น (AC-45 อยู่ที่ 04-booking/001-create-booking)
