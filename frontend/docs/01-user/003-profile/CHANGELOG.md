# Changelog: Profile (หน้าเว็บ)

ใหม่สุดอยู่บน

## 2026-12-18 — ปุ่มลบรูปโปรไฟล์ (backend 97c8278)
- `api/meApi.jsx` เพิ่ม `deleteAvatar()` → `DELETE /me/avatar` ได้ User ที่ `avatar_url` ว่าง
- `ProfileAvatar`: ลิงก์ "ลบรูปโปรไฟล์" ใต้วงกลม (เฉพาะตอนมี `avatar_url` และเปลี่ยนรูปได้) → หน้าต่างยืนยัน (`ProfileDialog`) → สำเร็จกลับเป็นตัวอักษรแรก ทั้งการ์ดและปุ่มชื่อใน header (`setTokens`) · พังแสดงข้อความในหน้าต่าง
- ใช้ได้ทั้ง `/profile` ของสมาชิกและหน้าโปรไฟล์ผู้ดูแล · โหมดบังคับเปลี่ยนรหัส (FE-109) ไม่มีลิงก์นี้เหมือนปุ่มกล้อง
- ตรวจ: test 145/145 (+4) · `CI=true` build ผ่าน · ยังไม่ได้กดลบกับ backend จริง

## 2026-12-18 — รับตัวจำกัดการกรอกรหัสเดิมผิด (backend c2f2b63)
- ข้อความ 429 ("กรอกรหัสผ่านเดิมผิดหลายครั้งเกินไป กรุณาลองใหม่ใน N นาที") แสดงผ่าน `apiErrorText` เดิมใน `ChangePasswordForm` ไม่ต้องแก้
- `ChangePasswordForm` เพิ่มข้อความเตือนใต้ช่องรหัสปัจจุบัน: ผิด 5 ครั้งใน 15 นาที → ออกจากระบบทุกอุปกรณ์ + พักการเปลี่ยนรหัสชั่วคราว (ครั้งที่ 5 ยังตอบ 422 ธรรมดา หน้าเว็บแยกไม่ออก)
- `utils/activityLog.jsx` เพิ่ม action `user.change_password_failed` + รายละเอียด reason (`wrong_password` / `rate_limited`) และ `sessions_revoked`
- ตรวจ: test 141/141 · `CI=true` build ผ่าน · ยังไม่ได้ลองกดผิด 5 ครั้งกับ backend จริง (จะเด้งบัญชีที่ทดสอบออกทุกเครื่อง)

## 2026-12-18 — FE-110 ตรวจกับระบบหลังบ้านจริง (ผ่าน API) + คืนค่า DB
- สำรองแถว `users` ของ `adminpracha@wisetsuk.com` และ `super@wisetsuk.com` ทั้งแถวก่อนเริ่ม (ไฟล์ JSON ใน scratchpad ของ session ไม่อยู่ใน repo)
- ยิงคำขอแบบเดียวกับหน้าเว็บด้วยสคริปต์ ผลกับระบบหลังบ้านจริง:
  - superadmin `PUT /superadmin/staff/usr-002` ด้วย body จาก `resetPasswordBody` (FE-111) → 200 · DB: `must_change_password = t`, `branch_id` ยังเป็นสาขาเดิม, `name_prefix`/`is_active` ไม่เปลี่ยน · Activity Log `admin.update` มี `password_reset: true`, `from_branch_id = to_branch_id`
  - รหัสไม่มีตัวเลข → 422 `fields.password` "รหัสผ่านต้องมีทั้งตัวอักษรและตัวเลข" (คีย์ตรงกับที่หน้าเว็บแสดงใต้ช่อง)
  - adminpracha ล็อกอินด้วยรหัส seed → 401 · ด้วยรหัสใหม่ → 200 และ `user.must_change_password = true` (ทั้งตอนล็อกอินและ `GET /me`) = เงื่อนไขที่ FE-108/FE-109 ใช้
  - `POST /me/password` → 200 · ธงกลับเป็น `false` · refresh token ของ adminpracha ถูกเพิกถอนหมด · ล็อกอินใหม่ได้ `must_change_password = false` และเรียก API ของ admin ได้ 200
- คืนค่า: `password_hash`, `must_change_password`, `last_login_at`, `updated_at` ของ 2 บัญชีตามที่สำรอง (เทียบทั้งแถวกับไฟล์สำรองแล้วตรง) · ลบ refresh token ที่เกิดจากเทส · ลบ Activity Log ที่เกิดจากเทส 11 แถว (id 4–14 ทั้งหมดอยู่ในช่วงเทส 15:42–15:43 สำรองไว้ก่อนลบ · ตารางไม่มี trigger กันลบ) → `activity_logs` กลับเป็น 3 แถว `refresh_tokens` 2 แถวเท่าเดิม · ลำดับ id (sequence) ขยับไปแล้ว ไม่กระทบการใช้งาน
- 🔴 เจอ: DB มี unique index `uq_single_superadmin` → มี superadmin ได้บัญชีเดียว ทางกู้ "superadmin ≥ 2 บัญชีรีเซ็ตให้กัน" ใช้ไม่ได้ → จดใน [backlog](backlog.md) · ปุ่มรีเซ็ตในแถว superadmin คนอื่น (FE-111) จึงยังไม่มีโอกาสแสดง
- สะดุดระหว่างเทส (ความผิดของสคริปต์ ไม่ใช่ระบบ): ลืมส่ง `confirm_password` ใน `POST /me/password` ได้ 422 — หน้าเว็บส่งอยู่แล้ว (`meApi.changePassword`)
- ยังไม่ได้ตรวจ: เปิดในเบราว์เซอร์ (หน้าจอพาไปหน้าเปลี่ยนรหัส, เมนู sidebar ล็อก, พิมพ์ URL อื่นแล้วเด้งกลับ, ข้อความที่ `/admin/login`, หน้าต่างรีเซ็ตรหัส) และขนาดจอ 390/820/1440 — ส่วนนี้มีแค่ unit test ครอบ · ยังไม่ติ๊ก AC-48/AC-37 ใน spec

## 2026-12-15 — FE-109 หน้าตาโหมดบังคับเปลี่ยนรหัส
- `StaffProfilePage`: ธง `must_change_password` → ไม่มีแท็บ แสดงฟอร์มเปลี่ยนรหัสอย่างเดียว · กล่องแจ้งสีเหลือง "บัญชีนี้ยังใช้รหัสผ่านตั้งต้น ..." · การ์ดซ้ายไม่มีปุ่มกล้อง
- `ChangePasswordForm` prop `currentPasswordHint` → ใต้ช่องรหัสปัจจุบัน "คือรหัสที่ได้รับจากหัวหน้าผู้ดูแลระบบ" (เฉพาะโหมดบังคับ)
- `AdminShell`: เมนูอื่นเป็น `span` จาง `aria-disabled` + title บอกเหตุผล (ไม่ใช่ลิงก์ จึงกดและ tab ไปไม่ได้) · เมนู "ข้อมูลส่วนตัว" และ Logout ใช้ได้
- `isPasswordChangeRequired()` ใช้ร่วมกับตัวกัน route (FE-108)
- ตรวจ: test 128/128 (+ `AdminShell.test.jsx` 2 ข้อ, `StaffProfilePage.test.jsx` +2 ข้อ) · eslint สะอาด · `CI=true` build ผ่าน
- ยังไม่ได้: ตรวจในเบราว์เซอร์และกับระบบหลังบ้านจริง (FE-110)

## 2026-12-15 — FE-108 ตัวกัน route บังคับเปลี่ยนรหัสตั้งต้น
- `components/auth/RequirePasswordChange.jsx` (ใหม่): ผู้ดูแลที่ `must_change_password === true` เปิดหน้าไหนในโซนผู้ดูแลก็ถูกพาไป `/{role}/profile?tab=password` · อยู่แท็บรหัสผ่านแล้วอยู่ต่อได้ · ธง false / ไม่มี field / member ไม่โดนกัน
- ซ้อนใต้ `AdminShell` ทั้ง admin และ superadmin (sidebar + Logout ยังอยู่) · ไม่กันหน้าบ้านสาธารณะ
- อ่านจาก user ใน authStorage ผ่าน `useCurrentUser` → reload แล้วยังกัน และเปลี่ยนตามทันทีเมื่อ auth เปลี่ยน
- ตรวจ: test 124/124 (`RequirePasswordChange.test.jsx` 6 ข้อ) · eslint สะอาด · `CI=true` build ผ่าน
- ยังไม่ได้: ตรวจกับระบบหลังบ้านจริงและในเบราว์เซอร์ (FE-110 — ต้องตั้งธงใน DB ก่อน) · หน้าตาโหมดบังคับยังไม่ทำ (FE-109): ตอนนี้แท็บข้อมูลและเมนู sidebar ยังแสดง กดแล้วถูกพากลับ
- กันแค่ฝั่งหน้าเว็บ ระบบหลังบ้านยังไม่ปฏิเสธ API (ดู backlog)

## 2026-12-15 — FE-107 คำเตือนในแท็บเปลี่ยนรหัสผ่าน
- กล่องเตือนสีเหลืองเหนือปุ่ม: "เมื่อเปลี่ยนรหัสผ่านแล้ว ระบบจะออกจากระบบในทุกอุปกรณ์ รวมถึงเครื่องนี้ ..." (backend เพิกถอน refresh token ทุกใบ) · มีผลทั้ง `/profile` และหน้าโปรไฟล์ผู้ดูแล
- ไม่ทำหน้าต่างยืนยันแบบ FE-105/106 — ผู้ใช้ถามแล้ว สรุปว่าไม่เพิ่มความปลอดภัย (ต้องกรอกรหัสเดิม + ยืนยันรหัสใหม่อยู่แล้ว และแสดงค่าก่อน/หลังไม่ได้)
- ปุ่มตาแสดง/ซ่อนรหัสมีอยู่แล้วใน `AuthInput` ทุกช่อง password ไม่ต้องทำเพิ่ม
- จด backlog รอระบบหลังบ้าน: จำกัดจำนวนครั้งกรอกรหัสเดิมผิด
- ตรวจ: test 118/118 · eslint สะอาด · `CI=true` build ผ่าน · ยังไม่ได้ตรวจในเบราว์เซอร์

## 2026-12-15 — FE-106 ยืนยันก่อนบันทึกข้อมูลส่วนตัว
- ผู้ใช้สั่ง (แบบเดียวกับ FE-105): กด "บันทึกข้อมูล" → ตรวจฟอร์มผ่านแล้วเปิดหน้าต่าง "ยืนยันการแก้ไขข้อมูล" แสดงเฉพาะช่องที่เปลี่ยน (ค่าเดิมขีดฆ่า → ค่าใหม่) · กด "ยืนยันบันทึก" ถึงยิง `PUT /me`
- ยกเลิก / ✕ / Esc / คลิกพื้นหลัง → ปิดหน้าต่าง ค่าที่แก้ยังอยู่ในฟอร์ม · 422 มี fields → ปิดหน้าต่าง แสดง error ใต้ช่อง · พังแบบอื่น → แจ้งในหน้าต่าง กดยืนยันซ้ำได้
- `ProfileDialog.jsx` + `.css` (ใหม่) กล่องหน้าต่างใช้ร่วมกับตัวอย่างรูปโปรไฟล์ · `profileChanges()` ใน `profileValidation.js`
- เบอร์ที่ต่างแค่ขีด/ช่องว่าง (`080-000-0001` กับ `0800000001`) ถือว่าไม่เปลี่ยน (`isProfileChanged` ด้วย) — เดิมบัญชีที่เก็บเบอร์มีขีดกดบันทึกได้ทั้งที่ไม่ได้แก้อะไร
- มีผลทั้ง `/profile` และหน้าโปรไฟล์ผู้ดูแล
- ตรวจ: test 118/118 · eslint สะอาด · `CI=true` build ผ่าน · ยังไม่ได้ตรวจในเบราว์เซอร์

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
