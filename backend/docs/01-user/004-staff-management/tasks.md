# Tasks: Staff management (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd) · task หน้าเว็บของ feature นี้ (FE-35–FE-39) อยู่ที่ [frontend/docs](../../../../frontend/docs/01-user/004-staff-management/tasks.md)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-10-16 (ไม่มี TestUpdateStaffUnknownBranch) · เทสที่มีแล้ว: `account/staff_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-14 · Test · ย้ายผู้ดูแลไปสาขาที่ไม่มีจริง · AC-18 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-15 · Implement · ตรวจสาขาตอนแก้ผู้ดูแล · AC-18 · T-14 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-78 · Test · ปลดสาขาและแทนที่ผู้ดูแลเดิม · AC-53 · — · เสร็จ 2026-10-22 · [BACKEND](tasks/BACKEND.md)
- T-79 · Implement · admin ไม่มีสาขาได้ + replace_current_admin · AC-53 · T-78 · เสร็จ 2026-10-22 · [BACKEND](tasks/BACKEND.md)

## ลำดับที่แนะนำ
- T-14 → T-15 อยู่ในกลุ่ม "ข้อผิดพลาดภายในระบบที่ควรเป็นข้อมูลไม่ถูกต้อง" ของลำดับรวม (ทำต่อจากกลุ่มกฎเหล็กและข้อมูลรั่ว)

## ตรวจความครบถ้วนกับ spec
- AC-18 [ช่องว่าง] ย้ายไปสาขาที่ไม่มีจริง → T-14, T-15 · ปิดช่องว่าง AC-21 บางส่วนด้วย
