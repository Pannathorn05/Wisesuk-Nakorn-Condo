# Tasks: Room search (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd) · task หน้าเว็บของ feature นี้ (FE-14–FE-18) อยู่ที่ [frontend/docs](../../../../frontend/docs/03-room/001-room-search/tasks.md)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-10-16 (ไม่มี TestSearchRooms, TestSearchMonthlyMatchesBooking) · เทสที่มีแล้ว: `room/amenities_test.go`, `room/closed_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-32 · Test · ค้นหาห้องว่าง · AC-12 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-42 · Test · ค้นหาใช้กติกาใบรายเดือนเดียวกับตอนจอง · AC-12 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-43 · Implement · ตัดห้องที่มีใบรายเดือนถืออยู่ · AC-12 · T-42 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)

## ลำดับที่แนะนำ
ตัดจากลำดับรวมใน `docs/Task-BE/README.md`
- ต่อมา (เทสปิด AC ที่ยังไม่มีเทส): T-32
- T-42, T-43 ไม่อยู่ในลำดับรวม · ดูหมายเหตุใน [backlog](backlog.md) ก่อนเริ่ม T-42

## ตรวจความครบถ้วนกับ spec
- AC-12 [ช่องว่าง] ค้นหาหลวมกว่าตอนจอง → T-42, T-43 · เทสที่เหลือ → T-32
