# Tasks: Activity log (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd) · task หน้าเว็บของ feature นี้ (FE-47–FE-51) อยู่ที่ [frontend/docs](../../../../frontend/docs/05-reporting/002-activity-log/tasks.md)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-10-16 (ไม่มีเทสใน `modules/reporting` และ `shared/audit`) · เทสที่เกี่ยวข้องที่มีแล้ว: `middleware/clientip_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-68 · Test · ดูประวัติการใช้งาน · AC-13 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-69 · Test · การกระทำทั้ง 32 อย่างถูกบันทึก · AC-13 · — · ยังไม่เริ่ม (บางส่วนมีเทสแล้ว 2026-10-22) · [BACKEND](tasks/BACKEND.md)

## ลำดับที่แนะนำ
- ต่อมา (เทสปิด AC ที่ยังไม่มีเทส): T-68, T-69

## ตรวจความครบถ้วนกับ spec
- AC-13 การบันทึกและการดูยังไม่มีเทส → T-68, T-69
