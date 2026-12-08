# Changelog: Profile (หน้าเว็บ)

ใหม่สุดอยู่บน

## 2026-12-09 — ย้ายเอกสารเข้า frontend/docs
- `docs/Task-FE/16-member-profile.md` → [tasks/FRONTEND.md](tasks/FRONTEND.md) · spec, plan, tasks แก้ให้ตรงโค้ดจริง

## 2026-12-08 — FE-102 ชื่อในการ์ดอยู่บรรทัดเดียว
- `hooks/useFitText.jsx` (ใหม่) วัดความกว้างแล้วย่อตัวอักษร คำนวณใหม่เมื่อขนาดกล่องเปลี่ยน / ชื่อเปลี่ยน / ฟอนต์โหลดเสร็จ · ต่ำสุด 14px แล้วตัดด้วย … และชี้เมาส์เห็นชื่อเต็ม
- ใช้ใน `ProfileSummaryCard` → มีผลทั้ง `/profile` และ `/bookings`
- ตรวจ: test 101/101 · `CI=true` build ผ่าน · ยังไม่ได้ตรวจในเบราว์เซอร์

## 2026-12-08 — FE-100 คำนำหน้าชื่อในโปรไฟล์
- ช่อง dropdown (นาย/นาง/นางสาว/ไม่ระบุ) อยู่หน้าสุดแถวเดียวกับชื่อ-นามสกุล กว้าง 140px · จอ ≤600px ยุบเป็นแถวเดียว
- ไม่บังคับ · ส่ง `name_prefix` เฉพาะเมื่อเลือกแล้ว (ส่ง `''` ระบบหลังบ้านตอบ 422)
- 🐞 แก้แล้ว: `updateMe` ใน `api/meApi.jsx` ตัด `name_prefix` ทิ้งก่อนส่ง เลือกแล้วบันทึกค่าไม่ขึ้น
- ⚠ backend ใน docker ของเครื่อง dev ต้อง build ใหม่ (`docker compose up -d --build api`) ถึงจะมี migration 0012 — ตัวเก่าไม่รู้จัก `name_prefix`
- ตรวจ: test 101/101 · `CI=true` build ผ่าน

## 2026-12-08 — FE-81–FE-85 เสร็จ
- `npm test` 66/66 · build ไม่มี warning · eslint สะอาด · curl กับระบบหลังบ้านจริง (บัญชี `member.3`) shape ของ `GET /me`, meta ของ `GET /bookings`, 422 ของ `PUT /me` และ `POST /me/password` ตรงกับโค้ด
- ยังไม่ได้ตรวจในเบราว์เซอร์ (visual / responsive) และไม่ได้ลองบันทึกสำเร็จกับบัญชี seed

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-48 ย้ายมาจาก `docs/SPEC.md`

## 2026-10-15 — route `/profile` เป็นหน้ากำลังพัฒนา
- เพิ่มพร้อมเมนูผู้ใช้ใน header (ดู 01-user/002-authentication) · `ComingSoonPage` ครอบ `RequireRole roles={["member"]} redirectTo="/login"`
