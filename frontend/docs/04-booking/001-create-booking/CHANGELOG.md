# Changelog: Create booking (หน้าเว็บ)

ใหม่สุดอยู่บน

## 2026-12-09 — ย้ายเอกสารเข้า frontend/docs
- `docs/Task-FE/18-member-booking-payment.md` → [tasks/FRONTEND.md](tasks/FRONTEND.md) · spec, plan, tasks แก้ให้ตรงโค้ดจริง

## 2026-12-08 — FE-91–FE-97 เสร็จ (โค้ด)
- โค้ดที่ `front-office/booking/` · ย้าย `DateFilterDropdown` / `calendar` / `roomChips` ไป `front-office/shared/` · ปฏิทินมี prop `minDate` / `placeholder`
- `npm test` 95/95 (util 21 + component 8) · build ไม่มี warning · eslint สะอาด · curl กับระบบหลังบ้านจริงเฉพาะเคสที่ไม่สร้างข้อมูล (422 ของ `POST /bookings`, 404 ห้องไม่มี, 400 สลิปผิดชนิด)
- ยังไม่ได้: ตรวจในเบราว์เซอร์ และจองจริง + ส่งสลิปจริง (ต้องคืนค่า DB หลังเทส — Gap 14)
- `REACT_APP_BANK_*` ยังไม่ได้ตั้ง — ทีมต้องยืนยันเลขบัญชีจริง

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-45 ย้ายมาจาก `docs/SPEC.md`

## 2026-08-15 — route `/rooms/:id` เป็นหน้ากำลังพัฒนา
- เพิ่มพร้อมหน้าค้นหาห้อง (FE-16 ที่ 03-room/001-room-search)
