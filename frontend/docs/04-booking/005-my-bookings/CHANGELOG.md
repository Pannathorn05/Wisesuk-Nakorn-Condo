# Changelog: My bookings (หน้าเว็บ)

ใหม่สุดอยู่บน

## 2026-12-09 — ย้ายเอกสารเข้า frontend/docs
- `docs/Task-FE/17-member-bookings.md` → [tasks/FRONTEND.md](tasks/FRONTEND.md) · spec, plan, tasks แก้ให้ตรงโค้ดจริง

## 2026-12-08 — FE-94–FE-96 แจ้งชำระเสร็จ (โค้ด)
- ดู [CHANGELOG ของ 001-create-booking](../001-create-booking/CHANGELOG.md) · ปิด Gap 8 (ปุ่มแจ้งชำระ) ของ FE-87

## 2026-12-08 — FE-86–FE-90 เสร็จ (โค้ด)
- โค้ดที่ `front-office/bookings/` + การ์ดกลาง `components/booking/BookingCard.jsx` · การ์ดโปรไฟล์ + layout ย้ายไป `front-office/shared/`
- `npm test` 74/74 (component test 4 ข้อ: success รวมปฏิเสธ + อาคาร/ชั้น, empty, error + ลองใหม่, `?page=abc`) · build ไม่มี warning · eslint สะอาด · curl กับระบบหลังบ้านจริง
- ยังไม่ได้: ตรวจในเบราว์เซอร์ และเทส success กับใบจองจริง (DB ยังไม่มีใบจอง)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-46 ย้ายมาจาก `docs/SPEC.md`

## 2026-10-15 — route `/bookings` เป็นหน้ากำลังพัฒนา
- เพิ่มพร้อมเมนูผู้ใช้ใน header (ดู 01-user/002-authentication)
