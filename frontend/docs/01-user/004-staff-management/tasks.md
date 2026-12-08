# Tasks: Staff management (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-14, T-15) อยู่ที่ [backend/docs](../../../../backend/docs/01-user/004-staff-management/tasks.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด
อ้างอิงหน้าจอ: prototype หน้า 40–42 ภาพ 53–55

- FE-35 · Implement · API layer + ตารางรายชื่อผู้ดูแล · AC-39 · FE-30, FE-28 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-36 · Implement · Modal เพิ่มผู้ดูแลใหม่ · AC-39 · FE-35 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-37 · Implement · Modal แก้ไขผู้ดูแล · AC-39 · FE-36 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-38 · Implement · ลบผู้ดูแล · AC-39 · FE-35 · ✅ เสร็จ 2026-09-22 (ข้อความยืนยันยังผิด ดู backlog) · [FRONTEND](tasks/FRONTEND.md)
- FE-39 · Implement · Responsive + Visual QA · AC-39 · FE-35–FE-38 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-99 · Implement · ช่องคำนำหน้าชื่อใน modal เพิ่ม (บังคับ) / แก้ไข (ไม่บังคับ ส่งเมื่อเลือก) · AC-39 · FE-36, FE-37, FE-98 · ✅ เสร็จ 2026-12-08 · [CHANGELOG](CHANGELOG.md)

## ตรวจความครบถ้วนกับ spec
- AC-39 ข้อคำนำหน้าชื่อ → FE-99
- AC-39 [ช่องว่าง] ระงับบัญชีและตั้งรหัสใหม่ → ยังไม่มี task (backlog)
- AC-39 [ช่องว่าง] ข้อความลบถาวร → ยังไม่มี task (backlog · ตรวจ 2026-10-16 ยังผิดอยู่)
