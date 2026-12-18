# Frontend: บังคับผู้ดูแลเปลี่ยนรหัสตั้งต้น (FE-108 – FE-110)

แตก task 2026-12-15 · ผู้ใช้ตัดสินให้ใช้ค่าที่แนะนำทุกข้อ (ดู [changes](../changes/README.md)) · ยังไม่ได้ implement
ปิดช่องว่าง AC-48 "[ยังไม่ implement] ผู้ดูแลที่ยังมีธงต้องเปลี่ยนรหัส" และ AC-37 "[ช่องว่าง] ไม่บังคับผู้ดูแลที่ได้รหัสตั้งต้นให้เปลี่ยนรหัส"
ทำคู่กับ FE-111 ปุ่มรีเซ็ตรหัสผ่านของ superadmin → [004-staff-management](../../004-staff-management/tasks/RESET-PASSWORD.md)
ไม่มีใน prototype (หน้าโปรไฟล์ผู้ดูแลเองก็ไม่มี — FE-104)

## ข้อเท็จจริงจากระบบหลังบ้าน (ตรวจโค้ด 2026-12-15 อ่านอย่างเดียว)

| เหตุการณ์ | ผลกับ `must_change_password` |
|---|---|
| superadmin สร้างแอดมิน (`POST /superadmin/staff`) | รหัสตั้งต้นร่วมจาก `STAFF_DEFAULT_PASSWORD` + ธง `true` |
| superadmin ตั้งรหัสใหม่ (`PUT /superadmin/staff/{id}` ส่ง `password`) | ธง `true` + เพิกถอน refresh token ทุกใบ |
| เจ้าของบัญชีเปลี่ยนรหัสเอง (`POST /me/password`) | ธง `false` + เพิกถอน refresh token ทุกใบ |

- `User.must_change_password` เป็น field บังคับใน openapi → มากับผลล็อกอินและ `GET /me` เสมอ
- ระบบหลังบ้าน **ไม่ได้กัน** API อื่นเมื่อธงเป็น `true` → ตัวกันของหน้าเว็บเป็นแค่ UX (คำขอ 403 อยู่ใน [backlog](../backlog.md))
- DB baseline ตอนนี้: ผู้ดูแลทั้ง 4 บัญชีธง `false`

## การตัดสินใจ (ผู้ใช้เลือกค่าที่แนะนำ 2026-12-15)
1. ระหว่างถูกบังคับ เปลี่ยนรหัสได้อย่างเดียว — ซ่อนแท็บข้อมูลส่วนตัว ไม่มีปุ่มกล้อง
2. เมนูอื่นใน sidebar แสดงแต่จางและกดไม่ได้ · Logout กดได้
3. ไม่กันหน้าบ้านสาธารณะ (หน้าแรก ค้นหาห้อง ฯลฯ) — กันเฉพาะโซนผู้ดูแล
4. เทสกับระบบหลังบ้านจริงได้ โดยสำรองแล้วคืนค่า DB ให้ตรง baseline หลังเทส (Hard Rule 5)

---

## FE-108 · ตัวกัน route สำหรับบัญชีที่ต้องเปลี่ยนรหัส
ขึ้นกับ: FE-104 · AC-48, AC-37

**ทำอะไร**
- component ตัวกัน (เช่น `components/auth/RequirePasswordChange.jsx`) ครอบ route ใน `AdminShell` ของทั้ง admin และ superadmin
- `getCurrentUser()?.must_change_password === true` และ path ไม่ใช่ `${home}/profile` → `<Navigate to="${home}/profile?tab=password" replace />` (`home` จาก `getHomePathForRole`)
- อยู่ที่ `${home}/profile` แล้วแต่ไม่มี `?tab=password` → บังคับเป็น `?tab=password`
- อ่านจาก authStorage (reload แล้วยังกันได้) + re-render เมื่อ auth เปลี่ยน (`useCurrentUser`)

**DoD**
- [x] ธง `true`: เปิด `/admin`, `/admin/bookings`, `/superadmin/staff` ฯลฯ → ไป `/{role}/profile?tab=password`
- [x] ธง `false` / ไม่มี field: ทุกหน้าเหมือนเดิม
- [x] หน้าบ้านสาธารณะไม่โดนกัน (ตัวกันอยู่แค่ใต้ `AdminShell`)
- [x] unit test ครบ 3 ข้อบน · eslint · `CI=true` build ผ่าน

> ✅ เสร็จ 2026-12-15: `components/auth/RequirePasswordChange.jsx` (`passwordChangeRedirect` + component) ซ้อนใต้ `AdminShell` ทั้ง admin และ superadmin ใน `routes/AppRoutes.jsx`
> ระหว่างรอ FE-109 หน้าโปรไฟล์ยังเห็นแท็บ "ข้อมูลส่วนตัว" แต่กดแล้วถูกพากลับแท็บรหัสผ่าน และเมนู sidebar ยังกดได้แต่ถูกพากลับเช่นกัน

## FE-109 · หน้าตาโหมดบังคับเปลี่ยนรหัส
ขึ้นกับ: FE-108 · AC-48

**ทำอะไร**
- `StaffProfilePage`: ธง `true` → ไม่แสดง `ProfileTabs` และแท็บข้อมูลส่วนตัว · แสดงกล่องข้อความเหนือฟอร์ม "บัญชีนี้ยังใช้รหัสผ่านตั้งต้น กรุณาตั้งรหัสผ่านใหม่ก่อนเริ่มใช้งาน" · การ์ดซ้ายแสดงรูปได้แต่ไม่มีปุ่มกล้อง
- `ChangePasswordForm`: prop ใหม่ (เช่น `currentPasswordHint`) → ใต้ช่องรหัสปัจจุบัน "คือรหัสที่ได้รับจากหัวหน้าผู้ดูแลระบบ"
- `AdminShell`: ธง `true` → เมนูอื่นจาง (`aria-disabled`, กดไม่ได้, ไม่อยู่ใน tab order) · เมนู "ข้อมูลส่วนตัว" และ Logout ใช้ได้
- เปลี่ยนสำเร็จ → flow เดิมของ FE-104 (ล้าง token → `/admin/login` พร้อมข้อความ) · ล็อกอินใหม่ได้ธง `false`

**DoD**
- [x] test: ธง `true` ไม่มีแท็บ, มีกล่องข้อความ, ไม่มีปุ่มกล้อง, มีคำอธิบายใต้ช่องรหัสปัจจุบัน
- [x] test: sidebar เมนูอื่น `aria-disabled` · Logout กดได้
- [x] ธง `false`: หน้าโปรไฟล์ผู้ดูแลเหมือน FE-104–FE-107 ทุกอย่าง
- [x] eslint · `CI=true` build ผ่าน

> ✅ เสร็จ 2026-12-15: `isPasswordChangeRequired()` ใน `RequirePasswordChange.jsx` ใช้ร่วมกันทั้งตัวกัน route, `AdminShell` และ `StaffProfilePage` (อ่าน user จาก authStorage ตัวเดียวกัน ตัดสินตรงกันเสมอ)

## FE-110 · ตรวจกับระบบหลังบ้านจริง + เอกสาร
ขึ้นกับ: FE-108, FE-109, FE-111 · AC-48, AC-37

**ทำอะไร**
1. สำรอง `password_hash`, `must_change_password` ของ `adminpracha@wisetsuk.com` (SQL อ่าน) ก่อนเริ่ม
2. superadmin กดรีเซ็ตรหัสให้ adminpracha (FE-111) → ตรวจ DB ธง `true` และ Activity Log มีการตั้งรหัสใหม่
3. ล็อกอิน adminpracha ด้วยรหัสที่ตั้ง → ถูกพาไปหน้าเปลี่ยนรหัส เมนูอื่นกดไม่ได้ พิมพ์ URL อื่นก็กลับมา
4. เปลี่ยนรหัสเอง → ออกจากระบบ + ข้อความที่ `/admin/login` → ล็อกอินใหม่ใช้งานได้ปกติ
5. คืน `password_hash` และ `must_change_password` ที่สำรองไว้ (SQL) → ล็อกอินด้วยรหัส seed ได้เหมือนเดิม
6. ตรวจในเบราว์เซอร์ 390 / 820 / 1440px
7. CHANGELOG · tasks.md · ติ๊ก spec AC-48 (ข้อบังคับเปลี่ยนรหัส) และ AC-37 (ช่องว่างนี้) · README ของ `frontend/docs`, `01-user`

> 🟡 2026-12-18 ตรวจผ่าน API จริง (สคริปต์ยิงคำขอแบบเดียวกับหน้าเว็บ) ข้อ 1, 2, 4, 5 ครบ · ข้อ 3 ตรวจแค่ฝั่ง API (ล็อกอินได้ ธง `true`) ส่วนหน้าจอพาไปหน้าเปลี่ยนรหัส/เมนูล็อก ยังไม่ได้เปิดดู · ข้อ 6 ยังไม่ได้ทำ (ไม่มีเครื่องมือเบราว์เซอร์ในรอบนี้) · ข้อ 7 ยังไม่ติ๊ก AC จนกว่าจะตรวจในเบราว์เซอร์ · รายละเอียดใน [CHANGELOG](../CHANGELOG.md)

**DoD**
- [ ] ข้อ 1–7 ครบ (เหลือ 3 ส่วนหน้าจอ, 6, 7) · DB กลับเป็น baseline (Activity Log ที่เกิดจากเทสลบไม่ได้ — จดใน CHANGELOG ว่ามีกี่แถว)
- [x] CHANGELOG บอกตรง ๆ ว่าตรวจอะไรแล้ว / ยังไม่ได้ตรวจอะไร
