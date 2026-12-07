# Tasks: Payment (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-10-16 (ไม่มีเทสที่ DoD ระบุ · ไม่มีช่องทาง `GET /bookings/{id}/slip`) · เทสที่มีแล้ว: `booking/statemachine_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-49 · Test · แจ้งชำระที่ถูกปฏิเสธไม่ทิ้งสลิป · AC-9 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-50 · Implement · ตรวจใบจองก่อนเขียนสลิป · AC-9 · T-49 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-51 · Test · ดูสลิปแบบตรวจสิทธิ์ · AC-17 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-52 · Implement · ช่องทางดูสลิปที่ตรวจสิทธิ์ · AC-17 · T-51, T-72 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-55 · Test · แจ้งชำระพร้อมกัน · AC-9 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-56 · Implement · ล็อกใบจองตอนแจ้งชำระ · AC-9 · T-55 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-62 · Test · แจ้งชำระเงิน · AC-9 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)

task ของ AC-17 ที่อยู่ที่ 00-walking-skeleton: T-72 สลิปจริงไม่เข้า git — ดู [tasks ของ 00](../../00-walking-skeleton/001-platform-foundation/tasks.md)

## ลำดับที่แนะนำ
ตัดจากลำดับรวมใน `docs/Task-BE/README.md`
- ก่อนสุด (กฎเหล็กและข้อมูลรั่ว): T-72 (ที่ 00), T-49, T-50, T-51, T-52
- ต่อมา (ทำพร้อมกันที่ยังไม่ยืนยัน): T-55, T-56
- ต่อมา (เทสปิด AC ที่ยังไม่มีเทส): T-62

## ตรวจความครบถ้วนกับ spec
- AC-9 [ช่องว่าง] สลิปกำพร้า → T-49, T-50 · [ยังไม่ยืนยัน] แจ้งชำระพร้อมกัน → T-55, T-56 · ยังไม่มีเทส → T-62
- AC-17 [ช่องว่าง] สลิปเข้า git → T-72 (ที่ 00) · [ยังไม่ implement] ดูสลิปแบบตรวจสิทธิ์ → T-51, T-52
