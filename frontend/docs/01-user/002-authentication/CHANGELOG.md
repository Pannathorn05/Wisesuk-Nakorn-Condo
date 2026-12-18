# Changelog: Authentication (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/01-user/002-authentication/CHANGELOG.md)

## 2026-12-15 — ปุ่มชื่อใน header: ยังไม่มีรูปแสดงตัวอักษรแรก
- ผู้ใช้ขอ: บัญชีที่ยังไม่อัปโหลดรูป แสดงวงกลมน้ำตาล + ตัวอักษรแรกของชื่อ (แบบการ์ดโปรไฟล์) แทนไอคอนคน · มีรูป → รูปเหมือนเดิม (commit 37190de)
- `front-office/layout/UserMenu.jsx` (`UserMenuAvatar` รับ `user`) + `UserMenu.css` (`.user-menu__avatar--initial`)
- ตรวจ: test 118/118 · `CI=true` build ผ่าน · ยังไม่ได้ดูในเบราว์เซอร์

## 2026-12-08 — FE-98 คำนำหน้าชื่อในหน้าสมัครสมาชิก
- ระบบหลังบ้าน (commit 6a7a612, migration 0012) บังคับ `name_prefix` ตอนสมัคร → ไม่ส่ง = 422 · เป็น breaking change ที่หน้าเว็บรู้ตอนจะ merge เข้า `main`
- `utils/namePrefix.js` (ตัวเลือก 4 ค่า, ตรวจค่า, แปลงเป็นภาษาไทย) + `components/auth/AuthSelect.jsx` (dropdown หน้าตาเดียวกับ `AuthInput`) + `utils/namePrefix.test.js`
- `RegisterPage` ช่องคำนำหน้าชื่อหน้าสุดแถวเดียวกับชื่อ-นามสกุล กว้าง 110px · จอ ≤480px ยุบเป็นแถวเดียว · `validateRegister` บังคับเลือก
- ตรวจ: test 101/101 · `CI=true` build ผ่าน · ยังไม่ได้สมัครจริงในเบราว์เซอร์กับระบบหลังบ้านที่มี migration 0012

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-36, 37, 43, 44 และ FE-21–FE-29 ย้ายมาจาก `docs/SPEC.md`, `docs/Task-FE/05-login-register.md`, `06-admin-login.md`

## 2026-10-15 — แยกประตู login ตามบทบาท (ผู้ใช้สั่งตรง)
- `/login` = **สมาชิกเท่านั้น** · บัญชี admin/superadmin ถูกปฏิเสธพร้อมข้อความ "บัญชีผู้ดูแลระบบไม่สามารถเข้าสู่ระบบที่หน้านี้ได้ กรุณาเข้าสู่ระบบที่หน้าสำหรับผู้ดูแลระบบ" (เดิมรับทุกบทบาทแล้วพาไปโซนของตัวเอง)
- `/admin/login` = **admin/superadmin เท่านั้น** (ปฏิเสธสมาชิกอยู่แล้วตั้งแต่ FE-28)
- ทั้งสองประตูเมื่อปฏิเสธ: ไม่เก็บ token ในเบราว์เซอร์ **และยกเลิก refresh token ที่เพิ่งออกให้ฝั่ง server** (`POST /auth/logout` ผ่าน `discardLoginResult` ใน `api/authApi.jsx`) → ปิดช่องว่าง SPEC AC-37 ที่ refresh token ของคนที่ถูกปฏิเสธยังใช้ได้อีก 30 วัน
- ค่าคงที่ `MEMBER_LOGIN_ROLES` / `ADMIN_LOGIN_ROLES` ใน `utils/roleRoutes.js` (แก้จุดเดียวถ้าทีมเปลี่ยนกติกา)
- ตรวจด้วย browser จริง 6/6: admin และ superadmin ที่ `/login` ถูกปฏิเสธ · member ที่ `/admin/login` ถูกปฏิเสธ · ทั้ง 3 กรณีไม่มี token ค้าง และ refresh token เดิมใช้ต่อได้ **401** · member ที่ `/login` และ admin/superadmin ที่ `/admin/login` เข้าได้ตามปกติ · backend มี `POST /auth/login` เส้นเดียวทุกบทบาท (ไม่ได้แก้ backend)

## 2026-10-15 — เมนูผู้ใช้ใน header ของสมาชิก (ผู้ใช้สั่งตรง ไม่ได้แตก task)
- แทนปุ่ม "ออกจากระบบ" เดิม (FE-24) ด้วยหน้าตาตาม prototype หน้า 16–17 ภาพ 23–24
- `components/layout/UserMenu.jsx` — ปุ่ม ไอคอนคน + ชื่อจริงจาก `authStorage` + ลูกศร (ชี้ขึ้นตอนเปิด) → dropdown: ประวัติการจอง / ข้อมูลส่วนตัว / ── / **ออกจากระบบ (แดง)** · admin/superadmin ที่เปิดหน้า Guest เห็นเมนู "ระบบผู้ดูแล" แทนลิงก์หน้าสมาชิก
- `components/layout/LogoutConfirmModal.jsx` — modal "กดยืนยัน / เพื่อออกจากระบบ" + ยกเลิก / ยืนยัน ตามภาพ 24 (logic ออกจากระบบเดิม)
- จอแคบ: เมนูชื่อผู้ใช้กางเป็นรายการในเมนูมือถือ · route `/bookings`, `/profile` เป็น `ComingSoonPage` ครอบ `RequireRole roles={["member"]} redirectTo="/login"` (หน้า Member ยังไม่อยู่ในขอบเขต)
- ตรวจด้วย browser จริง (ร่วมกับกระดิ่งแจ้งเตือน) 30 จุด ผ่านครบ 2 รอบ: ยังไม่ login ปุ่มเดิม · ชื่อจริง/ลำดับเมนู/เส้นคั่น/สีแดง/ลูกศรหมุน · ปิดด้วยคลิกข้างนอก/Esc · ลิงก์ไป placeholder · modal ออกจากระบบ: ยกเลิก/✕ ไม่ออก, ยืนยันแล้วยิง logout + ล้าง token/user · admin เห็น "ระบบผู้ดูแล" · 390/820/1440px ไม่มี horizontal scroll · ไม่มี console error
- ส่วนกระดิ่งแจ้งเตือนบันทึกใน 01-user/006-notifications
- หมายเหตุตอนย้าย: ไฟล์ทั้งสองอยู่ที่ `front-office/layout/` แล้ว และ roleRoutes เป็น `.jsx`

## 2026-09-22 — FE-26–FE-29 เสร็จ (ขอบเขตถูกขยาย ผู้ใช้อนุมัติ)
- อัปเดต `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` ให้ตรงกันแล้วว่าทำได้เฉพาะ "หน้า login + redirect ตาม role + guard" ส่วนหน้าแดชบอร์ด/หน้าจัดการหลัง login **ยังห้ามทำ** เป็น placeholder ไปก่อน
- แยก layout เป็น `GuestLayout` (header เมนูเต็ม + footer เดิม) กับ `AdminAuthLayout` (`AuthHeader` โลโก้อย่างเดียว ไม่มี footer ตามภาพ 51) — `App.js` เหลือแค่ `BrowserRouter` + `AppRoutes`
- `src/pages/admin/AdminLogin/AdminLoginPage.jsx` reuse `AuthCard`/`AuthInput`/`AuthForm.css`/`authApi`/`authValidation` จาก FE-21 ทั้งหมด ไม่สร้าง component หรือระบบ auth ชุดใหม่
- `authStorage` เก็บ `user` (role) เพิ่มจาก token เพื่อให้ redirect/guard รอด reload · `utils/roleRoutes.js` แมป role → ปลายทาง ตามที่ `docs/openapi.yaml` (UserRole) กำกับไว้เอง · `components/auth/RequireRole.jsx` กัน route โซนผู้ดูแล
- เชื่อมจริง: `POST /api/v1/auth/login` (endpoint เดียวทุกบทบาทตาม spec) — **ไม่มี endpoint admin login แยก และไม่ได้สร้างใหม่**
- ตรวจด้วย browser จริงกับบัญชี seed จริงทั้ง 3 บทบาท: `superadmin` → `/superadmin` · `admin` → `/admin` · `admin` เข้า `/superadmin` ถูกเด้งกลับ `/admin` · `member` ที่ประตู admin ถูกปฏิเสธพร้อมข้อความ และ **token ถูกล้างทิ้งไม่เหลือค้าง** · เข้า `/admin` ตอนยังไม่ login เด้งไป `/admin/login` · รหัสผ่านผิดโชว์ข้อความจาก backend จริง · หน้า Guest ยังมี nav + footer เหมือนเดิม · ไม่มี console error
- `npm test` ผ่าน (2/2), `npm run build` ไม่มี warning, `eslint` สะอาด, responsive 390/820/1440px ไม่มี horizontal scroll, ไม่มีไฟล์ backend ถูกแก้

## 2026-09-10 — "ลืมรหัสผ่าน" เข้าขอบเขต SPEC
- `docs/SPEC.md` AC-23 รับ "ลืมรหัสผ่าน" เข้า scope · ต้องเปลี่ยนลิงก์เป็น `/forgot-password` และทำหน้าใหม่ 2 หน้า (ยังไม่ได้แตก task) — รอระบบหลังบ้าน T-20–T-22

## 2026-09-08 — FE-21–FE-25 เสร็จ
- `src/api/authApi.jsx` (register/login/logout), `src/utils/authValidation.js` (mirror กฎ validate ของ backend), `src/utils/authStorage.jsx` เพิ่ม event `onAuthChange` ให้ component อื่นรู้ทันทีว่า login/logout เปลี่ยนสถานะ (ไม่ต้อง reload), `src/hooks/useAuthState.js`
- `src/components/auth/` ใหม่ (`AuthCard`, `AuthInput` มี toggle แสดง/ซ่อนรหัสผ่านในตัว, `AuthForm.css`) ใช้ร่วมกันทั้ง Login/Register, ไอคอนใหม่ 4 ตัวใน `src/components/icons/index.jsx` (`IconMail`, `IconLockClosed`, `IconEye`/`IconEyeOff`, `IconUser`)
- เชื่อมจริง: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout` — **เจอ gap สำคัญตอน curl จริง**: response จริงห่อด้วย `{ data: {...} }` ต่างจากตัวอย่าง schema เปล่า ๆ ใน `docs/openapi.yaml` แก้โค้ดให้ unwrap ถูกจุดแล้ว
- `Header.jsx` สลับปุ่ม login/register เป็นปุ่ม "ออกจากระบบ" ปุ่มเดียวเมื่อ login อยู่
- ตรวจแล้วด้วย browser จริง (Playwright) ต่อ backend ที่รันอยู่จริง ไม่ mock: สมัครสมาชิกจริงสำเร็จ → token เก็บถูกคีย์ → header เปลี่ยนเป็น "ออกจากระบบ" ทันที → logout แล้ว token ถูกลบ → login ซ้ำด้วยบัญชีเดิมสำเร็จ → เข้า `/login` ซ้ำตอน login อยู่แล้ว redirect กลับหน้าแรกอัตโนมัติ → รหัสผ่านผิดโชว์ข้อความจาก backend จริง ("อีเมลหรือรหัสผ่านไม่ถูกต้อง") → สมัครอีเมลซ้ำโชว์ field error ใต้ช่องอีเมลจริง ("อีเมลนี้ถูกใช้งานแล้ว") → ยืนยันรหัสผ่านไม่ตรงกันถูกกันไว้ฝั่ง client ก่อนยิง request จริง
- `npm run build` compile สำเร็จไม่มี warning, `eslint` ทั้ง `src/` ผ่านสะอาด, responsive จริงที่ 390/1280px ไม่มี horizontal scroll ทั้ง Login/Register, backend ไม่ถูกแก้
