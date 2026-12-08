# Frontend: หน้าประวัติการจองห้องพัก (FE-86 – FE-90)

ย้ายจาก `docs/Task-FE/17-member-bookings.md` เมื่อ 2026-12-09 · เนื้อหาเป็นแผนก่อน implement + บันทึกตอนทำเสร็จ ไม่ได้แก้ข้อความ (แก้แค่ลิงก์ให้ชี้ที่อยู่ใหม่)
ผลการตรวจอยู่ใน [CHANGELOG](../CHANGELOG.md) · การตัดสินใจตาม Gap อยู่ใน [changes](../changes/README.md)
prototype จริงอยู่ที่ `frontend/prototype/ตัวอย่าง Website v2.pdf`
Gap 8 (ปุ่มแจ้งชำระ) ปิดแล้วด้วย FE-96 ที่ [001-create-booking](../../001-create-booking/tasks/FRONTEND.md)

---

# Phase FE-17 — หน้าประวัติการจองห้องพัก (Member)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 19 (รูปภาพที่ 27)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 27 | 19 (ล่าง) | หน้า "ประวัติการจองห้องพัก": การ์ดโปรไฟล์ซ้าย (ตัวเดียวกับหน้าข้อมูลส่วนตัว) + รายการการ์ดใบจองด้านขวา |

> ✅ **implement แล้ว 2026-12-08**: Gap ทุกข้อใช้ค่าที่แนะนำ · โค้ดอยู่ที่ `frontend/src/front-office/bookings/` + การ์ดกลาง `frontend/src/components/booking/BookingCard.jsx`
> การ์ดโปรไฟล์ซ้าย + layout ย้ายไป `front-office/shared/` (`AccountLayout`, `ProfileSummaryCard`, `useProfile`) ใช้ร่วมกับ `/profile`
> ตรวจแล้ว: `npm test` 74/74 (มี component test ของหน้านี้ 4 ข้อ: success รวมปฏิเสธ+อาคาร/ชั้น, empty, error+ลองใหม่, `?page=abc`), `npm run build` ไม่มี warning, `eslint` สะอาด, curl กับ backend จริง (shape ของ `GET /bookings`, `GET /bookings/{id}` 404, `GET /rooms/{id}`, `page=0` → 400)
> **ยังไม่ได้**: ตรวจในเบราว์เซอร์จริง (visual / responsive) และเทส success กับใบจองจริง (Gap 11 — DB ยังไม่มีใบจองเลย ไม่ได้สร้างข้อมูลทดสอบ)

**Frontend only:** ใช้ endpoint ที่ backend มีอยู่แล้วเท่านั้น ไม่สร้าง/แก้อะไรใน `backend/`
หน้านี้**อ่านอย่างเดียว** ตาม prototype (ไม่มีปุ่มยกเลิก / แจ้งชำระในภาพ — ดู Gap 8)

DoD ของทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
และ error **400 / 401 / 403 / 404 แสดงเป็นภาษาคน**

---

## Section map จาก prototype

**ส่วนหัว:** h1 "ประวัติการจองห้องพัก" · subtitle "ทำรายการจอง และตรวจสอบสถานะการจองของคุณ" · พื้นครีม · Header สมาชิก + Footer ปกติ

**การ์ดซ้าย:** เหมือนภาพ 25 ทุกอย่าง (avatar, ชื่อ, อีเมล, เป็นสมาชิกมาตั้งแต่, จำนวนการจองทั้งหมด) → ใช้ `ProfileSummaryCard` จาก FE-82

**รายการด้านขวา:** การ์ดขาวมุมมน 1 ใบต่อใบจอง เรียงลงมา (ในภาพมี 3 ใบ ไม่มีตัวกรอง ไม่มีเลขหน้า)
- มุมซ้ายบน: chip ประเภท `รายเดือน` / `รายวัน` (พื้นน้ำตาลอ่อน)
- มุมขวาบน: badge สถานะ — `อนุมัติแล้ว` (เขียว) · `รอตรวจสอบ` (เหลือง) · `ปฏิเสธ` (แดง)
- ข้อมูลซ้าย (label: ค่า):
  - **รายเดือน**: สาขา · อาคาร · ชั้น · ห้อง · วันที่จอง · นัดทำสัญญา
  - **รายวัน**: สาขา · ห้อง · วันที่เข้าพัก
- ข้อมูลขวา "ยอดชำระ:": รายเดือน `ค่ามัดจำการทำสัญญา: 500` / รายวัน `ค่าห้องพัก: 500` → เส้นคั่น → `รวม: 500 บาท`
- วันที่ในภาพเป็น `2026-02-12`

> การ์ดใบจองหน้าตาเดียวกับ modal ประวัติการจองของ admin (ภาพ 70, `pages/admin/Members/MemberBookingsModal.jsx`) เกือบทุกจุด

---

## API จริงที่มีอยู่แล้ว (จาก `docs/openapi.yaml`)

| ส่วนในหน้า | Endpoint | หมายเหตุ |
|---|---|---|
| รายการใบจอง | `GET /api/v1/bookings?page=&page_size=&status=&stay_type=` | `BookingPage` (`{ data: Booking[], meta }`) · ใบของตัวเองเท่านั้น เรียงใหม่สุดก่อน · **member เท่านั้น** (role อื่น 403) · มี `branch_name`, `room_number` ให้แล้ว · `latest_payment` **ไม่มีในใบ `pending_payment`** · `status` ค่าแปลก → 400 |
| รายละเอียดใบ (หาเหตุผลที่ถูกปฏิเสธ) | `GET /api/v1/bookings/{bookingID}` | คืน `latest_payment` **เสมอถ้าเคยแจ้งชำระ** รวมใบที่ถูกปฏิเสธ (`latest_payment.status = rejected`, `reject_reason`) · ใบของคนอื่น → 404 |
| อาคาร / ชั้น | `GET /api/v1/rooms/{roomID}` (public) | `Room.building`, `Room.floor` · ห้องที่ถูกลบหรือสาขาปิด → 404 |
| การ์ดซ้าย | `GET /api/v1/me` | ผ่าน `useProfile` ของ FE-81 · จำนวนการจองใช้ `meta.total_items` ของรายการนี้ได้เลย ไม่ต้องยิงซ้ำ |

`BookingStatus` มีแค่ 4 ค่า: `pending_payment` / `awaiting_review` / `approved` / `cancelled`
**ไม่มี `rejected`** — admin ปฏิเสธสลิปแล้วใบเด้งกลับเป็น `pending_payment` (ดู Gap 1)

มีอยู่แล้วในโค้ด: `listMyBookings`, `getBooking` (`api/bookingApi.jsx`), `getRoom` (`api/roomApi.jsx`), `utils/bookingFormat.jsx` (`getBookingStatus`, `getStayTypeLabel`, `formatBookingDate`, `formatBookingAmount`), CSS badge `components/admin/BookingStatus.css`, `Pagination`, `ProfileSummaryCard` + `useProfile`, route `/bookings` (ตอนนี้เป็น `ComingSoonPage` ใน `RequireRole` member อยู่แล้ว)

---

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement (มีค่าที่แนะนำ)

1. **badge "ปฏิเสธ" ไม่มีใน `BookingStatus`** — ใบที่ถูกปฏิเสธคือ `pending_payment` ที่มี `latest_payment.status = rejected` แต่รายการไม่แนบ `latest_payment` ให้ใบ `pending_payment`
   - **แนะนำ**: ใบ `pending_payment` ในหน้าปัจจุบันให้ยิง `GET /bookings/{id}` เพิ่ม (เฉพาะใบสถานะนี้ หน้าละไม่เกิน 10 ใบ)
     - `latest_payment.status === "rejected"` → badge **ปฏิเสธ** (แดง) + แสดง `เหตุผล: {reject_reason}` ในการ์ด
     - ไม่มี `latest_payment` → badge **รอชำระเงิน** (เทา)
     - ยิงไม่สำเร็จ → แสดงเป็น **รอชำระเงิน** การ์ดไม่พัง
   - ทางเลือก: ไม่ยิงเพิ่ม แสดง "รอชำระเงิน" ทุกใบ (ผู้ใช้จะไม่รู้ว่าโดนปฏิเสธ — ไม่แนะนำ)
   - ขอ backend (ไม่บล็อก): แนบ `latest_payment` ให้ใบ `pending_payment` ในรายการด้วย จะได้ไม่ต้องยิงทีละใบ
2. **ข้อความ badge**: ภาพเขียน "อนุมัติแล้ว" แต่ util กลางใช้ "อนุมัติ"
   - **แนะนำ**: ใช้ `getBookingStatus` เดิมให้ตรงกันทั้งระบบ (แบบเดียวกับ Gap 4 ของ [15-admin-members.md](../../../01-user/005-members/tasks/FRONTEND.md)) · เพิ่มสถานะ "ปฏิเสธ" เป็น helper แยก ไม่แก้ enum เดิม
   - ใบ `cancelled` ต้องแสดงได้ด้วย ("ยกเลิก" แดง) แม้ภาพไม่มี
3. **อาคาร / ชั้น (รายเดือน) ไม่มีใน `Booking`**
   - **แนะนำ**: ยิง `GET /rooms/{room_id}` **ครั้งเดียวต่อห้องที่ไม่ซ้ำ** ของใบรายเดือนในหน้านั้น แล้ว cache ไว้ · 404 / พัง → แสดง `-` การ์ดไม่พัง
   - ทางเลือก: ตัดอาคาร/ชั้นออก (ไม่ต้องยิงเพิ่ม)
4. **field ในการ์ดเทียบของจริง** (ใช้ชุดเดียวกับการ์ดของ admin):
   | ป้ายในภาพ | field | หมายเหตุ |
   |---|---|---|
   | chip | `stay_type` | `getStayTypeLabel` |
   | สาขา / ห้อง | `branch_name` / `room_number` | ว่าง → `-` |
   | วันที่จอง | `created_at` | |
   | นัดทำสัญญา (รายเดือน) | `appointment_at` | ไม่มีค่า → "รอผู้ดูแลนัดหมาย" |
   | วันที่เข้าพัก (รายวัน) | `check_in_date` – `check_out_date` + `nights` | ภาพมีแค่วันเข้า **แนะนำ** "เข้า – ออก (N คืน)" เพราะข้อมูลมีครบ |
   | ค่ามัดจำ / ค่าห้องพัก + รวม | `total_amount` | บรรทัดเดียว + รวมค่าเดียวกัน |
   | (ไม่มีในภาพ) รหัสการจอง | `code` (`PT-001`) | **แนะนำ**แสดงไว้ — สมาชิกต้องใช้อ้างอิงตอนติดต่อสาขา |
5. **รูปแบบวันที่**: ภาพใช้ `2026-02-12` แต่ทั้งระบบใช้ `DD-MM-YYYY`
   - **แนะนำ**: ใช้ `formatBookingDate` เดิม (`DD-MM-YYYY`) ให้สม่ำเสมอ
6. **ใช้การ์ดร่วมกับ admin**: `BookingCard` อยู่ใน `pages/admin/...` แต่กฎใน `front-office/README.md` ห้ามหน้าบ้าน import จากหลังบ้าน
   - **แนะนำ**: ย้ายการ์ดไปไว้ส่วนกลาง `components/booking/BookingCard.jsx` (+ CSS) แล้วให้ทั้ง modal ของ admin และหน้านี้ใช้ตัวเดียวกัน
     ส่วนที่ต่างกันส่งเป็น prop (เช่น `statusOverride` สำหรับ "ปฏิเสธ", `onSlip` ไม่ส่ง = ไม่มีปุ่ม) · **หน้าตา modal ของ admin ต้องไม่เปลี่ยน**
   - ทางเลือก: ก็อปการ์ดมาทำใหม่ในหน้าบ้าน (เร็วกว่า แต่มี 2 ชุดต้องดูแล)
7. **แบ่งหน้า**: ภาพไม่มี แต่ใบจองจะโตเรื่อย ๆ
   - **แนะนำ**: `Pagination` เดิม `page_size=10` เก็บ `?page=` ใน URL ซ่อนเมื่อมีหน้าเดียว · ไม่ทำตัวกรองสถานะ/ประเภท (ไม่มีในภาพ แม้ API รองรับ)
8. **ปุ่มยกเลิก / แจ้งชำระ / ดูสลิป ไม่มีในภาพ**
   - `POST /bookings/{id}/cancel` (เฉพาะ `pending_payment`) และ `POST /bookings/{id}/payment` มีอยู่ แต่เป็นส่วนของ booking flow
   - ✅ 2026-12-08: เพิ่มปุ่ม "แจ้งชำระเงิน" / "ส่งหลักฐานใหม่" ให้ใบรอชำระแล้ว (FE-96 ใน [18-member-booking-payment.md](../../001-create-booking/tasks/FRONTEND.md)) · ปุ่มยกเลิกยังไม่มี
   - **แนะนำ (เดิม)**: หน้านี้อ่านอย่างเดียวตามภาพ · ใบ "รอชำระเงิน" / "ปฏิเสธ" แสดงข้อความสั้น ๆ ว่าต้องทำอะไรต่อ (เช่น "กรุณาแจ้งชำระเงินเพื่อยืนยันการจอง") · เพิ่มปุ่มเมื่อแตก task booking flow
9. **empty state**: สมาชิกที่ยังไม่เคยจอง (ข้อมูลจริงตอนนี้ไม่มีใบจองเลย)
   - **แนะนำ**: "คุณยังไม่มีประวัติการจอง" + ปุ่ม **"ค้นหาห้องพัก"** ไป `/rooms`
10. **`?page=` เกินจำนวนหน้า** (เช่นใบถูกยกเลิกจนหน้าหายไป) → ได้ `data` ว่างแต่ `total_items > 0` → พากลับหน้า 1 อัตโนมัติ ไม่แสดง empty ผิด ๆ
11. **ข้อมูลสำหรับเทส success**: ตอนนี้ไม่มีใบจอง ต้องสร้างผ่าน API ด้วยบัญชี member (`POST /bookings` + `POST /bookings/{id}/payment`) และให้ admin อนุมัติ / ปฏิเสธ / ตั้งนัด
    ให้ครบทุกแบบ: รายเดือนอนุมัติ+นัดแล้ว, รายวันรอตรวจสอบ, รายวันถูกปฏิเสธ, รอชำระ, ยกเลิก · **เทสเสร็จต้องคืนค่า DB ให้ตรง baseline** (ใบจอง / payment / notification / activity log / สถานะห้อง / `booking_code_seq` / ไฟล์สลิป)

---

## Tasks

**FE-86 · ย้าย `BookingCard` ไปส่วนกลาง (refactor ไม่เปลี่ยนหน้าตา)**
- ทำ: ย้ายการ์ดจาก `MemberBookingsModal.jsx` ไป `components/booking/BookingCard.jsx` + CSS ตาม Gap 6 · เพิ่ม prop `statusOverride`, `note` (ข้อความใต้ข้อมูล), `onSlip` (optional)
- ขึ้นกับ: FE-78 (admin)
- DoD:
  - modal ประวัติการจองของ admin หน้าตาและพฤติกรรมเหมือนเดิมทุกอย่าง (ดูสลิป, อาคาร/ชั้น, โหลดเพิ่ม)
  - หน้าบ้านไม่มี import จาก `pages/admin` · `npm test` / `build` ผ่าน

**FE-87 · หน้า `/bookings`: รายการใบจอง + แบ่งหน้า**
- ทำ:
  - `front-office/bookings/MyBookingsPage.jsx` + CSS แทน `ComingSoonPage` (ใน `RequireRole` member เดิม)
  - hook `useMyBookings({ page })` ใช้ `listMyBookings` · layout 2 คอลัมน์เหมือนหน้าข้อมูลส่วนตัว (การ์ดซ้ายใช้ `ProfileSummaryCard` โดยส่ง `meta.total_items` เป็นจำนวนการจอง)
  - การ์ดใบจองตาม Gap 4–5 · `Pagination` ตาม Gap 7 · แก้หน้าเกินตาม Gap 10
- ขึ้นกับ: FE-86, FE-82
- DoD: E2E ครบ 4 สถานะ
  - **loading** = skeleton การ์ดซ้าย + การ์ดใบจอง 3 ใบ
  - **error** (500 / เน็ตหลุด) = ข้อความ + ปุ่มลองใหม่ที่กดแล้วกลับมาได้จริง · **400** (เขียนทับ response) ข้อความภาษาคน
  - **empty** ตาม Gap 9 กดปุ่มแล้วไป `/rooms`
  - **success** = การ์ดตรงกับ curl ทุก field · เรียงใหม่สุดก่อน · ใบรายเดือน/รายวันแสดงชุด field ถูกต้อง · ใบ `cancelled` แสดงได้
  - **401** กลับหน้า login พร้อม "เซสชันหมดอายุ" · admin เข้า `/bookings` ถูกเด้งไปหน้าของ role ตัวเอง
  - เมนู "ประวัติการจอง" ใน dropdown Header พามาหน้านี้ · pagination (เขียน `page_size=1` ทับ) หน้า 2 ได้ใบต่างจริง · `?page=abc` / `?page=99` ไม่พัง

**FE-88 · สถานะ "ปฏิเสธ" + เหตุผล**
- ทำ: ตาม Gap 1 — ยิง `getBooking` เฉพาะใบ `pending_payment` ในหน้าปัจจุบัน (พร้อมกัน ยกเลิกได้เมื่อเปลี่ยนหน้า) → `statusOverride` "ปฏิเสธ" + `เหตุผล: …` · ข้อความแนะนำขั้นต่อไปตาม Gap 8 · util แยก `getMemberBookingStatus(booking, detail)` + unit test
- ขึ้นกับ: FE-87
- DoD:
  - ใบที่ admin ปฏิเสธแสดง badge แดง "ปฏิเสธ" + เหตุผลตรงกับ `reject_reason`
  - ใบรอชำระที่ยังไม่เคยแจ้งชำระ แสดง "รอชำระเงิน"
  - `GET /bookings/{id}` พัง (เขียนทับ response) → ใบนั้นแสดง "รอชำระเงิน" ส่วนอื่นของหน้าไม่กระทบ
  - ไม่ยิง `GET /bookings/{id}` ให้ใบสถานะอื่น (ตรวจใน Network tab)

**FE-89 · อาคาร / ชั้น ของใบรายเดือน**
- ทำ: ตาม Gap 3 — รวม `room_id` ไม่ซ้ำของใบรายเดือน → `getRoom` ทีละห้อง (cache ใน hook ข้ามการเปลี่ยนหน้า)
- ขึ้นกับ: FE-87
- DoD:
  - อาคาร/ชั้นตรงกับ `GET /rooms/{id}` · ห้องเดียวกันหลายใบยิงครั้งเดียว · ใบรายวันไม่ยิง
  - ห้องที่ถูกลบ (404) / API พัง → `-` การ์ดยังแสดงครบ

**FE-90 · Responsive + Visual QA + อัปเดตเอกสาร + คืนข้อมูลทดสอบ**
- ทำ:
  - เทียบภาพ 27: การ์ดขาวมุมมน, chip น้ำตาลอ่อน, badge มุมขวา 3 สี, กล่องยอดชำระชิดขวาพร้อมเส้นคั่น
  - จอแคบ: การ์ดซ้ายขึ้นไปอยู่บน · ในการ์ดใบจอง ยอดชำระลงไปอยู่ใต้ข้อมูล
  - อัปเดตตารางใน [README.md](../../../../../docs/Task-FE/README.md), `.claude/CLAUDE.md` (`/bookings` ไม่ใช่ placeholder แล้ว), `front-office/README.md`
- ขึ้นกับ: FE-86…FE-89
- DoD:
  - ตรวจจริงที่ 390/820/1440px ไม่มี horizontal scroll
  - `npm run build` ไม่มี warning · `npm test` ผ่าน · `eslint` สะอาด · ไม่มี console error
  - `git diff` ไม่มีไฟล์ใน `backend/` ถูกแก้
  - ข้อมูลทดสอบคืนค่าตรง baseline ตาม Gap 11

---

## สิ่งที่ควรขอทีม backend (ไม่บล็อกงานนี้)

- แนบ `latest_payment` ให้ใบ `pending_payment` ใน `GET /bookings` ด้วย (ตอนนี้ต้องยิง `GET /bookings/{id}` ทีละใบเพื่อรู้ว่าถูกปฏิเสธ) — Gap 1
- เพิ่ม `building` / `floor` ใน `Booking` (ตอนนี้ต้องยิง `GET /rooms/{id}` เพิ่ม) — Gap 3
