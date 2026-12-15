# Tasks: Payment (ระบบหลังบ้าน)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ backend/docs](../../README.md#กติกาทุก-task-จาก-agentsmd)
สถานะตรวจกับโค้ดจริงเมื่อ 2026-12-15 · เทสที่มีแล้ว: `booking/statemachine_test.go`, `booking/slip_test.go`

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

- T-49 · Test · แจ้งชำระที่ถูกปฏิเสธไม่ทิ้งสลิป · AC-9 · — · เสร็จ 2026-12-15 · [BACKEND](tasks/BACKEND.md)
- T-50 · Implement · ตรวจใบจองก่อนเขียนสลิป · AC-9 · T-49 · เสร็จ 2026-12-15 · [BACKEND](tasks/BACKEND.md)
- T-51 · Test · ดูสลิปแบบตรวจสิทธิ์ · AC-17 · — · เสร็จ 2026-12-15 · [BACKEND](tasks/BACKEND.md)
- T-52 · Implement · ช่องทางดูสลิปที่ตรวจสิทธิ์ · AC-17 · T-51 · เสร็จ 2026-12-15 (ยังค้างแก้ openapi) · [BACKEND](tasks/BACKEND.md)
- T-55 · Test · แจ้งชำระพร้อมกัน · AC-9 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-56 · Implement · ล็อกใบจองตอนแจ้งชำระ · AC-9 · T-55 · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)
- T-62 · Test · แจ้งชำระเงิน · AC-9 · — · ยังไม่เริ่ม · [BACKEND](tasks/BACKEND.md)

task ของ AC-17 ที่อยู่ที่ 00-walking-skeleton: T-72 สลิปจริงไม่เข้า git — ดู [tasks ของ 00](../../00-walking-skeleton/001-platform-foundation/tasks.md) · หลัง T-52 ไม่มีโค้ดไหนเขียนสลิปลงดิสก์แล้ว T-72 เหลือเป็นแค่กันไฟล์เก่าบนเครื่อง dev

## ลำดับที่แนะนำ
ตัดจากลำดับรวมใน `docs/Task-BE/README.md`
- ก่อนสุด (กฎเหล็กและข้อมูลรั่ว): T-72 (ที่ 00) · T-49, T-50, T-51, T-52 เสร็จแล้ว
- ต่อมา (ทำพร้อมกันที่ยังไม่ยืนยัน): T-55, T-56
- ต่อมา (เทสปิด AC ที่ยังไม่มีเทส): T-62

## ตรวจความครบถ้วนกับ spec
- AC-9 [ยังไม่ยืนยัน] แจ้งชำระพร้อมกัน → T-55, T-56 · ยังไม่มีเทสกรณีสำเร็จ → T-62
- AC-17 ครบ (T-51, T-52) · ค้างแก้ `docs/openapi.yaml` (สิทธิ์แก้ `docs/` ยังถูกปิดอยู่)
