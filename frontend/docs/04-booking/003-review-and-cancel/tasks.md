# Tasks: Review and cancel (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-53, T-54, T-57–T-60, T-63) อยู่ที่ [backend/docs](../../../../backend/docs/04-booking/003-review-and-cancel/tasks.md)
รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ
อ้างอิงหน้าจอ: prototype หน้า 47 ภาพ 61

- FE-57 · Implement · หน้ารายการจอง + แถบกรองสถานะ/ประเภท + pagination · AC-49 · FE-52 · ✅ เสร็จ 2026-10-14
- FE-58 · Implement · ดูสลิป (modal) · AC-49 · FE-57 · ✅ เสร็จ 2026-10-14
- FE-59 · Implement · modal "จัดการ" รายละเอียดใบจอง · AC-49 · FE-57 · ✅ เสร็จ 2026-10-14
- FE-60 · Implement · อนุมัติการจอง · AC-49 · FE-59 · ✅ เสร็จ 2026-10-14
- FE-61 · Implement · ปฏิเสธการจอง (ต้องกรอกเหตุผล) · AC-49 · FE-59 · ✅ เสร็จ 2026-10-14
- FE-62 · Implement · ตั้ง/แก้วันนัดทำสัญญา · AC-49 · FE-59 · ✅ เสร็จ 2026-10-14
- FE-63 · Implement · Responsive + Visual QA · AC-49 · FE-57–FE-62 · ✅ เสร็จ 2026-10-14

FE-52 (AdminShell) อยู่ที่ 05-reporting/001-dashboard

## ตรวจความครบถ้วนกับ spec (ตรวจโค้ด 2026-10-16)
- AC-49 เขียนใหม่ตามโค้ดเมื่อ 2026-10-16
- ข้อเมนูและแดชบอร์ด → FE-52–FE-56 (ที่ 05-reporting/001-dashboard) · หน้าอื่นในเมนู → AC-50, 51, 52
- ข้อรายการจอง ดูสลิป จัดการ อนุมัติ ปฏิเสธ นัดทำสัญญา อัปเดตทันที → FE-57–FE-63
- [ช่องว่าง] ไม่มีปุ่มยกเลิก → ยังไม่มี task (backlog F-H2) · [ช่องว่าง] ค้นไม่ได้ → ยังไม่มี task (backlog)
