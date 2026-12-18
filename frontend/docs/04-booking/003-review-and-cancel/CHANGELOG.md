# Changelog: Review and cancel (หน้าเว็บ)

ใหม่สุดอยู่บน · คัดจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") ตรงตัว · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/04-booking/003-review-and-cancel/CHANGELOG.md)

## 2026-12-18 — เปิดสลิปพร้อม token (ตาม backend 1ba4644)
- backend ย้ายสลิปเข้า DB: `slip_url` = `/api/v1/bookings/{id}/payments/{pid}/slip` ต้องล็อกอิน → `<img src>` / ลิงก์ตรงใช้ไม่ได้แล้ว (401)
- `api/client.jsx` เพิ่ม `apiClient.getBlob` (ส่ง Authorization + ต่ออายุ token เหมือน get) · `api/bookingApi.jsx` เพิ่ม `slipPath` / `fetchSlip`
- `hooks/useSlipImage.jsx` โหลดเป็น object URL (revoke ตอนปิด) · สถานะ loading / ready / missing / error + ลองใหม่
- `SlipModal` และลิงก์ "ดูสลิป" ใน `ManageBookingModal` ใช้ hook นี้ · slip_url แบบเดิม (/uploads/slips) ขึ้น "เปิดสลิปไม่ได้ ไฟล์อาจถูกลบไปแล้ว"
- ตรวจ: test 140/140 (เพิ่ม client getBlob + slipPath) · `CI=true` build ผ่าน · ยังไม่ได้ทดสอบกับ backend จริง (Docker ในเครื่องยังไม่มี migration 0013)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-49 และ FE-57–FE-63 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-FE/12-admin-bookings.md`

### สถานะการ implement หน้าจัดการการจอง (role admin) (2026-10-14)

ครบทั้ง FE-57–FE-63 ตามที่ระบุใน [12-admin-bookings.md](../../../../docs/Task-FE/12-admin-bookings.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: หน้าจัดการห้องพัก / รายละเอียดสาขา / สมาชิก ของ role admin

- `api/adminApi.jsx` → `approveBooking`, `rejectBooking`, `setBookingAppointment` · `api/bookingApi.jsx` ใหม่ → `getBooking`
- `hooks/useAdminBookings.js` (`page_size` 20, ไม่ส่ง `branch_id`) · `hooks/useBookingDetail.js`
- `utils/bookingFormat.js` เพิ่มวันเวลาไทย, แปลงช่อง `datetime-local` ไป-กลับ (ส่ง RFC3339 `+07:00`), แปล `PaymentStatus` (+3 เทส รวม 17/17)
- `pages/admin/Bookings/` — `AdminBookingsPage` (segmented filter 2 กลุ่ม + ตาราง 9 คอลัมน์ + `Pagination` ซ่อนเมื่อหน้าเดียว + ข้อความสำเร็จ),
  `SlipModal`, `ManageBookingModal` (รายละเอียด + อนุมัติ/ปฏิเสธ/นัดทำสัญญา), `BookingModals.css`
- `components/admin/BookingStatus.css` — ย้าย badge สถานะออกจาก CSS แดชบอร์ดให้ 2 หน้าใช้ร่วม · route `/admin/bookings` แทน placeholder
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: แท็บสถานะ 5 แท็บตาม enum จริง (ทั้งหมด / รอชำระเงิน / รอตรวจสอบ / อนุมัติแล้ว / ยกเลิก) — **ไม่มีแท็บ "ปฏิเสธ"** ·
  ตัวกรองอยู่ใน URL ค่าผิดรูปแบบถูกแก้เป็นค่าเริ่มต้นก่อนยิง · "ดูสลิป" เป็น modal ใช้ `latest_payment` จากแถว (แถวไม่มีสลิปแสดง `-`) ·
  "จัดการ" เป็น modal ยิง `GET /bookings/{id}` ปุ่มขึ้นตามสถานะ/ประเภท · ไม่มีปุ่มยกเลิก (ไม่มี endpoint ของ admin) · ใบ `cancelled` ไม่มีฟอร์มนัด ·
  409 โหลดสถานะใหม่ทั้ง modal และตาราง · ไม่ทำช่องค้นหา (ไม่มีในภาพ)
- ต่างจากไฟล์ task เล็กน้อย: รูปสลิปเสียแสดง**ข้อความ**แทน `ImageWithFallback` เพราะไอคอนอาคารของ component นั้นสื่อผิดความหมายสำหรับสลิป
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **72 จุด ผ่านครบ 2 รอบติดกัน** (คืนข้อมูลทดสอบเป็นสภาพเดียวกันก่อนแต่ละรอบ):
  ใบจองทดสอบ 7 ใบครอบทุกสถานะ (+1 ใบสาขาบางแค) · ตารางตรง curl, ใบสาขาอื่นไม่โผล่, ไม่มี `branch_id` ใน request ·
  แท็บสถานะ/ประเภทส่งค่าถูกและใช้ร่วมกันได้, รีโหลด/back ได้ผลเดิม, `?status=rejected&stay_type=x&page=abc` ไม่พัง ·
  pagination (เขียน `page_size=2` ทับ) + เปลี่ยนตัวกรองกลับหน้า 1 + `?page=99` · loading / error + ลองใหม่ / 400 + ล้างตัวกรอง / empty ทั้ง 2 แบบ ·
  สลิปโหลดจาก `slip_url` จริง, รูปเสียมีข้อความแทน, ปิดได้ 3 ทาง · modal: loading / 404 / 403 / 500 + ลองใหม่, ปุ่มตรงตามสถานะทุกกรณี ·
  **ปฏิเสธ**: กันค่าว่างฝั่ง client, 422 จริงจาก backend (ดัดแปลง body ข้าม client) ขึ้นใต้ช่อง, สำเร็จแล้วใบกลับเป็น "รอชำระเงิน" + เปิดใหม่เห็น "ถูกปฏิเสธ: เหตุผล" ·
  **อนุมัติ**: กดรัวยิงครั้งเดียว, แดชบอร์ดรอตรวจสอบ −1 และห้องรายเดือนว่าง −1 ตรง curl, 409 จริง (อนุมัติผ่าน API ตัดหน้า) ขึ้นข้อความ backend + modal/ตารางโหลดสถานะใหม่, 404 เป็นภาษาคน ·
  **นัดทำสัญญา**: กันวันในอดีตฝั่ง client, 422 จริง ("วันนัดหมายต้องเป็นวันในอนาคต"), 400 จริงเมื่อชี้ไปใบรายวัน, 403, สำเร็จแล้ว backend เก็บ 10:30 เวลาไทยตรงวัน และเปิดใหม่เติมค่าเดิม ·
  responsive 390/820/1440px ไม่มี horizontal scroll และ modal พอดีจอ · admin บางแคเห็นแค่ใบของสาขาตัวเอง · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว** (เทียบ baseline ที่จดก่อนเทส): ใบจอง/payment/notification = 0, activity log = 4, ห้องทุกห้อง `available`, ไฟล์สลิป = 0,
  sequence ของ bookings/payments/notifications **และ `booking_code_seq`** กลับเป็นยังไม่ถูกใช้ (ใบถัดไปเป็น `PT-001` จริง)
- `npm test` ผ่าน (17/17), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้
