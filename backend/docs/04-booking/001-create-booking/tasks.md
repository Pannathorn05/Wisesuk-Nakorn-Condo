# Tasks: Create booking (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd) · หน้าเว็บของ feature นี้ (AC-45) อยู่ที่ [frontend/docs](../../../../frontend/docs/04-booking/001-create-booking/tasks.md)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-10-16 (ไม่มีเทสที่ DoD ระบุ · ไม่มี exclusion constraint หรือ unique index กันใบซ้อนใน migrations) · เทสที่มีแล้ว: `booking/statemachine_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-45 · Test · จองพร้อมกันและฐานข้อมูลกันใบซ้อน · AC-8 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-46 · Implement · กฎกันใบซ้อนที่ฐานข้อมูล · AC-8 · T-45 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-47 · Test · จองห้องในสาขาที่ปิด · AC-8 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-48 · Implement · ตรวจสาขาเปิดอยู่ตอนจอง · AC-8 · T-47 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-61 · Test · สร้างการจองรายวันและรายเดือน · AC-6, AC-7 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)

## ลำดับที่แนะนำ
ตัดจากลำดับรวมใน `docs/Task-BE/README.md`
- ก่อนสุด (กฎเหล็ก): T-45, T-46, T-47, T-48
- ต่อมา (เทสปิด AC ที่ยังไม่มีเทส): T-61

## ตรวจความครบถ้วนกับ spec
- AC-6, AC-7 ยังไม่มีเทส → T-61
- AC-8 [ช่องว่าง] ไม่มีกฎที่ฐานข้อมูล → T-45, T-46 · จองสาขาที่ปิด → T-47, T-48 · ใบรายวันไม่กันใบรายเดือนหลังเปลี่ยนประเภท → ยอมรับความเสี่ยง 2026-10-16 (T-40, T-41 ปิด) (อยู่ที่ 03-room/002-room-management)
