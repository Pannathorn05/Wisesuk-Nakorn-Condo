# Changelog: Platform foundation (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") และ `docs/BUG-AUDIT-2026-10-15.md` · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/00-walking-skeleton/001-platform-foundation/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- แยกส่วนหน้าเว็บของ `docs/SPEC.md`, `docs/PLAN.md` และ `docs/Task-FE/` เป็นโฟลเดอร์ตาม feature เริ่มจากกลุ่มนี้ (ดู [changes](changes/README.md))

## 2026-10-16 — จัดโฟลเดอร์หน้าบ้านเป็นโมดูล (ผู้ใช้สั่งตรง)
- ย้ายไฟล์หน้าบ้าน 76 ไฟล์ไปที่ `frontend/src/front-office/` แยกเป็น `home/ branches/ rooms/ contact/ auth/ layout/ shared/` (รายละเอียดและกติกาอยู่ใน `frontend/src/front-office/README.md`)
- ของที่หลังบ้านใช้ร่วมคงอยู่ส่วนกลาง (`components/common`, `components/auth`, `hooks/`, `utils/`, `api/`)
- `FilterDropdown` ย้ายจาก `components/room-search/` ไป `components/common/` เพราะหน้าจัดการห้อง (admin) และ Activity Log (superadmin) ใช้ด้วย
- ไม่ได้แก้ logic ใด ๆ แค่ย้ายไฟล์และแก้ path การ import (สคริปต์ตรวจแล้วไม่มี import เสีย) · build/lint/test 26/26 ผ่าน · smoke test ด้วย browser จริง 20/20 (หน้าบ้านทุกหน้า + หน้าหลังบ้านที่ใช้ของที่ย้าย)

## 2026-10-15 — ตรวจบั๊กทั้งระบบ (รายงานอย่างเดียว ไม่แก้โค้ด)
- `npm run build` (CI) / `npm test` / `eslint` ผ่าน (26/26 เทส ไม่มี warning)
- การปฏิเสธ `map_url`/`href` แบบ `javascript:` ฝั่ง React 19 ทำงาน (ไม่เกิด XSS จริงแม้ backend รับค่า)
- ข้อที่ยังค้างของ feature นี้ย้ายไปไว้ใน [backlog](backlog.md)

## 2026-10-04 — เขียนเอกสาร FE-00, FE-01 ใหม่ให้ตรงกับโค้ดจริง
- ตรวจจากโค้ดและเปิดหน้าจริงใน browser กับ backend ที่รันอยู่ · เจอ Footer คอลัมน์ "ติดต่อเรา" ไม่แสดงอะไรตอน error (อยู่ใน backlog)

## 2026-10-01 — `api/client.jsx` รองรับ `FormData`
- เพิ่มระหว่างงานหน้าจัดการสาขา (FE-40) สำหรับอัปโหลดรูปแบบ multipart

## 2026-09-22 — layout ที่ 2 และ 3
- แยก layout เป็น `GuestLayout` (header เมนูเต็ม + footer) กับ `AdminAuthLayout` (`AuthHeader` โลโก้อย่างเดียว ไม่มี footer) — `App.js` เหลือแค่ `BrowserRouter` + `AppRoutes` (งาน FE-26)
- `components/layout/AdminShell.jsx` — layout ที่ 3 (sidebar ซ้าย + `<Outlet/>` ขวา) · จอแคบ sidebar กลายเป็นแถบบนเลื่อนแนวนอน (งาน FE-30)
- `components/auth/RequireRole.jsx` กัน route โซนผู้ดูแล

## 2026-08-15 — FE-00, FE-01 เสร็จ
- โค้ดอยู่ที่ `frontend/` (Create React App เดิม ไม่ได้เปลี่ยน build tool)
- `src/api/` เชื่อม `GET /api/v1/branches` จริง (curl ทดสอบกับ backend ที่รันอยู่แล้วก่อนเขียนโค้ด)
- `src/components/layout/` (Header + Footer)
- `src/routes/AppRoutes.jsx` — route Guest ครบ 7 เส้นทาง หน้าที่ยังรอใช้ `ComingSoonPage` กันพัง ไม่ error
- ตรวจแล้ว: `npm test` ผ่าน (2/2), `npm run build` compile สำเร็จไม่มี warning, responsive ตรวจจริงที่ 390/820/1440px ผ่านครบ, ไม่มีไฟล์ backend ถูกแก้
