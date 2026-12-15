# Changelog: Profile (หน้าเว็บ)

ใหม่สุดอยู่บน

## 2026-12-15 — FE-105 ดูตัวอย่างรูปโปรไฟล์ก่อนยืนยัน
- ผู้ใช้สั่ง: เลือกรูปแล้วยังไม่อัปโหลด → หน้าต่างตัวอย่างวงกลม 200px (ตัดภาพแบบเดียวกับที่แสดงจริง) · ปุ่ม "ยืนยันเปลี่ยนรูป" / "ยกเลิก" / ลิงก์ "เลือกรูปอื่น"
- กดยืนยันถึงยิง `POST /me/avatar` · ระหว่างอัปโหลดปิดหน้าต่างไม่ได้ · สำเร็จ → ปิดหน้าต่างและรูปในการ์ด/header เปลี่ยน · พัง → ข้อความในหน้าต่าง ลองใหม่หรือยกเลิกได้ รูปเดิมไม่เปลี่ยน
- ไฟล์ผิดชนิด/เกิน 5MB: เลือกครั้งแรก → ข้อความใต้รูปเหมือนเดิม · เลือกรูปอื่นในหน้าต่าง → ข้อความในหน้าต่าง คงรูปตัวอย่างเดิม
- มีผลทั้ง `/profile` ของสมาชิกและหน้าโปรไฟล์ผู้ดูแล (ใช้ `components/profile/ProfileAvatar.jsx` ตัวเดียวกัน)
- ตรวจ: test 116/116 (`ProfileAvatar.test.jsx` 6 ข้อ: ตัวอย่างก่อนยิง API + ยกเลิก, ยืนยันสำเร็จ, 400 แล้วลองใหม่ได้) · eslint สะอาด · `CI=true` build ผ่าน · ยังไม่ได้ตรวจในเบราว์เซอร์

## 2026-12-15 — FE-104 หน้าข้อมูลส่วนตัวของผู้ดูแล + รูปแบบเบอร์โทร
- ย้ายของที่ใช้ร่วมกับผู้ดูแลไป `src/components/profile/`: `ProfileAvatar` (+ `.css`, test), `ProfileInfoForm`, `ChangePasswordForm`, `profileValidation`, `ProfileTabs` (ใหม่), `ProfileForms.css` (เดิม `front-office/profile/ProfilePage.css`) · `apiErrorText` → `src/utils/` · `displayName`, `avatarInitial` → `src/utils/userDisplay.js`
- `pages/admin/Profile/StaffProfilePage.jsx` ใช้ทั้ง `/admin/profile` และ `/superadmin/profile` · การ์ดซ้าย: รูป + ปุ่มกล้อง, ชื่อ, อีเมล, บทบาท · สาขา (ไม่มีจำนวนการจอง เพราะ `GET /bookings` ใช้ได้เฉพาะสมาชิก)
- `ProfileInfoForm` prop `phoneLocked` (superadmin): ช่องเบอร์อ่านอย่างเดียว + "เบอร์ติดต่อของบริษัท ไม่สามารถแก้ไขได้" · ส่งเบอร์เดิมกลับตามที่ `PUT /me` บังคับ · ไม่ตรวจกฎ 10 หลัก
- `ChangePasswordForm` prop `loginPath` → ผู้ดูแลไป `/admin/login` · หน้า login ผู้ดูแลแสดงข้อความสีเขียวจาก `state.notice`
- sidebar: เมนู "ข้อมูลส่วนตัว" ทั้ง 2 role · ชื่อใน sidebar ใช้ `useCurrentUser` เปลี่ยนตามทันทีหลังบันทึก · เมนูชื่อผู้ใช้บน header หน้าบ้านของผู้ดูแลมีลิงก์ "ข้อมูลส่วนตัว"
- `formatPhone` ใน `utils/phone.jsx` (10 หลัก → `080-000-0001`, 9 หลักขึ้นต้น 0 → `02-872-7800`, อื่น ๆ คืนค่าเดิม) ใช้ที่: ฟอร์มโปรไฟล์ (โหมดดู), ตารางสมาชิกของ admin, การ์ดการจอง (สมาชิก/admin), modal จัดการการจอง, เบอร์สาขา (footer, ติดต่อ, รายการ/รายละเอียดสาขา, หน้าแก้สาขาโหมดดู), Activity Log ช่องเบอร์ · ลิงก์ `tel:` ยังใช้ค่าดิบ
- แก้ lint ค้างจาก FE-103 ใน `ProfileAvatar.test.jsx` (input มี `aria-label`)
- ตรวจ: test 115/115 · eslint ทั้ง `src` สะอาด · `CI=true` build ผ่าน · ไม่มีไฟล์ใน `backend/`
- ยังไม่ได้: เปิดในเบราว์เซอร์ทั้ง 2 role · ลองบันทึก/อัปโหลดรูป/เปลี่ยนรหัสกับระบบหลังบ้านจริง (จะเปลี่ยนข้อมูลใน DB ต้องคืนค่าหลังเทส)

## 2026-12-15 — รูปโปรไฟล์ในปุ่มชื่อผู้ใช้ (header)
- ผู้ใช้สั่ง: ปุ่มชื่อมุมขวาบน (`front-office/layout/UserMenu.jsx`) ใช้รูปโปรไฟล์วงกลม 24px แทนไอคอนคน · ไม่มี `avatar_url` หรือโหลดรูปไม่ได้ → ไอคอนคนแบบเดิม
- เปลี่ยนรูปที่ `/profile` แล้ว header เปลี่ยนตามทันที (`setTokens({ user })` → `useCurrentUser`)
- ตรวจ: test 110/110 · `CI=true` build ผ่าน · eslint สะอาด · ยังไม่ได้ตรวจในเบราว์เซอร์

## 2026-12-14 — FE-103 ปุ่มเปลี่ยนรูปโปรไฟล์
- ระบบหลังบ้านเพิ่ม `POST /me/avatar` แล้ว (commit e04e2c6 · multipart field `image` · JPG/PNG/WEBP ≤ 5MB · ตอบ `User` ที่มี `avatar_url` ใหม่เป็น URL เต็ม `/files/:id`)
- `ProfileAvatar.jsx` (ใหม่) แยกรูปวงกลมออกจาก `ProfileSummaryCard` · ปุ่มกล้องมุมขวาล่างตามภาพ 25 · พรีวิวด้วย object URL ระหว่างอัปโหลด (รูปจางลง + "กำลังอัปโหลดรูป...") · สำเร็จ → `setUser` + `setTokens({ user })` · พัง → รูปเดิม + ข้อความใต้รูป · เลือกไฟล์เดิมซ้ำได้
- ปุ่มกล้องมีเฉพาะ `/profile` (`/bookings` ใช้การ์ดเดียวกันแต่ไม่ส่ง `onAvatarChanged`)
- `utils/imageUpload.js` (ใหม่) กฎไฟล์รูปกลาง · ไม่ได้แก้ `validateSlip` ของหน้าแจ้งชำระ
- ตรวจ: test 110/110 (เพิ่ม `imageUpload.test.js` 2 ข้อ + `ProfileAvatar.test.jsx` 5 ข้อ: ไม่มีปุ่มเมื่อไม่ส่ง onChanged, ชนิดผิด, ใหญ่เกิน, สำเร็จ, 400 จาก backend) · `CI=true` build ผ่าน
- ยังไม่ได้: อัปโหลดจริงในเบราว์เซอร์ — backend ใน docker ของเครื่อง dev ต้อง build ใหม่ก่อน (`docker compose up -d --build api`)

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
