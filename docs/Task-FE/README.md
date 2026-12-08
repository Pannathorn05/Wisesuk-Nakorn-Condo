# Frontend Guest — แผนงานทีละหน้า

> **ย้ายไป `frontend/docs/` ครบแล้ว** (01–15 เมื่อ 2026-10-16 · 16–18 เมื่อ 2026-12-09) — โฟลเดอร์นี้เป็นต้นฉบับอ้างอิงเท่านั้น งานใหม่เขียนที่ [frontend/docs](../../frontend/docs/README.md)

แตก task จาก `frontend/prototype/ตัวอย่าง Website v2.pdf` ทีละหน้าจอ ตามขอบเขต Guest ที่กำหนดใน `docs/c.md` และ `.claude/CLAUDE.md`
อ้างอิง API จริงจาก `docs/openapi.yaml` เท่านั้น — ไม่เดา ไม่สร้าง endpoint ใหม่ ไม่ mock แทนของจริง

**หมายเหตุเรื่องเลข task**: ไฟล์ในโฟลเดอร์นี้ใช้ prefix **FE-** (ไม่ใช่ `T-`) เพราะ `docs/TASKS.md` ใช้ `T-01…T-70` ไปแล้วทั้งฝั่ง backend และฝั่ง frontend รวม role (Phase 8: T-59…T-67) เพื่อไม่ให้เลขชนกันและอ้างอิงกำกวมเวลาพูดถึง "T-17" ว่าเป็นของ Phase ไหน

**DoD ของทุก task ที่ดึงข้อมูลจาก API ต้องมี E2E checklist ครบ 4 สถานะ**: `loading` / `empty` / `error` (พร้อมปุ่มลองใหม่) / `success` — ส่วนไหนเป็น static content ล้วน (ไม่มี API) ไม่ต้องมี 4 สถานะนี้ แต่ต้องระบุไว้ชัดว่าเป็น static

## สถานะรายหน้า

| # | หน้า (ตาม prototype) | อ้างอิงในไฟล์ PDF | ไฟล์ task | สถานะ |
|---|---|---|---|---|
| 1 | Homepage | หน้า 1, รูปภาพที่ 1–2 | [01-homepage.md](01-homepage.md) | **implement แล้ว** (FE-00…FE-07) |
| 2 | หน้ารวมสาขา (Branches List) | หน้า 2, รูปภาพที่ 3 | [02-branches.md](02-branches.md) | **implement แล้ว** (FE-08…FE-13) |
| 3 | หน้ารายละเอียดสาขา + แผนที่ (BranchDetail + Map) | หน้า 3–8, รูปภาพที่ 4–12 | [02-branches.md](02-branches.md) | **implement แล้ว** (FE-08…FE-13) |
| 4 | หน้าค้นหาห้องพัก + Filter + ผลลัพธ์ + modal ข้อจำกัด Guest | หน้า 9–12, รูปภาพที่ 13–17 | [03-room-search.md](03-room-search.md) | **implement แล้ว** (FE-14…FE-18) |
| 5 | หน้า Contact | หน้า 13, รูปภาพที่ 18 | [04-contact.md](04-contact.md) | **implement แล้ว** (FE-19…FE-20) |
| 6 | หน้า Login / Register | หน้า 14, รูปภาพที่ 19–20 | [05-login-register.md](05-login-register.md) | **implement แล้ว** (FE-21…FE-25) |
| 7 | หน้า Login ของ Admin / Super Admin | หน้า 39, รูปภาพที่ 51 | [06-admin-login.md](06-admin-login.md) | **implement แล้ว** (FE-26…FE-29) — ขอบเขตถูกขยายแล้วเมื่อ 2026-09-22 (เฉพาะหน้า login + guard, หน้าแดชบอร์ดยังไม่ทำ) |
| 8 | หน้าแดชบอร์ดของหัวหน้าผู้ดูแลระบบ | หน้า 39, รูปภาพที่ 52 | [07-superadmin-dashboard.md](07-superadmin-dashboard.md) | **implement แล้ว** (FE-30…FE-34) — ขอบเขตถูกขยายแล้วเมื่อ 2026-09-22 (เฉพาะแดชบอร์ด superadmin, อีก 3 เมนูยัง placeholder) |
| 9 | หน้าจัดการผู้ดูแลระบบ (Super Admin) | หน้า 40–42, รูปภาพที่ 53–55 | [08-superadmin-staff.md](08-superadmin-staff.md) | **implement แล้ว** (FE-35…FE-39) — ขอบเขตขยายแล้ว 2026-09-22 · ทีมเคาะ: superadmin = ทุกสาขา, admin = สาขาเดียวตาม backend |
| 10 | หน้าจัดการสาขา + แก้ไขรายละเอียดสาขา (Super Admin) | หน้า 43–44, รูปภาพที่ 56–57 | [09-superadmin-branches.md](09-superadmin-branches.md) | **implement แล้ว** (FE-40…FE-46) — ขอบเขตขยายแล้ว 2026-10-01 · Gap ใช้ค่าที่แนะนำในไฟล์ task |
| 11 | หน้าประวัติการใช้งาน (Activity Log) ของ Super Admin | หน้า 45, รูปภาพที่ 58 | [10-superadmin-activity-logs.md](10-superadmin-activity-logs.md) | **implement แล้ว** (FE-47…FE-51) — ขอบเขตขยายแล้ว 2026-10-01 · Gap ใช้ค่าที่แนะนำ (กรอง `actor_role=admin`) |
| 12 | หน้าแดชบอร์ดของผู้ดูแลระบบ (Admin เห็นเฉพาะสาขาตัวเอง) | หน้า 46, รูปภาพที่ 60 | [11-admin-dashboard.md](11-admin-dashboard.md) | **implement แล้ว** (FE-52…FE-56) — ขอบเขตขยายแล้ว 2026-10-14 (เฉพาะแดชบอร์ด admin อีก 4 เมนูยัง placeholder) · Gap ใช้ค่าที่แนะนำ |
| 13 | หน้าจัดการการจองของผู้ดูแลระบบ (Admin) | หน้า 47, รูปภาพที่ 61 | [12-admin-bookings.md](12-admin-bookings.md) | **implement แล้ว** (FE-57…FE-63) — ขอบเขตขยายแล้ว 2026-10-14 · Gap ใช้ค่าที่แนะนำ (5 แท็บตาม enum จริง ไม่มีแท็บ "ปฏิเสธ") |
| 14 | หน้าจัดการรายละเอียดห้องพัก + เพิ่ม/แก้ไขห้อง (Admin) | หน้า 47–48, รูปภาพที่ 62–64 | [13-admin-rooms.md](13-admin-rooms.md) | **implement แล้ว** (FE-64…FE-70) — ขอบเขตขยายแล้ว 2026-10-15 · Gap ใช้ค่าที่แนะนำ (เพิ่มช่องประเภทการเข้าพัก + ประเภทห้องที่ไม่บังคับ) |
| 15 | หน้าจัดการรายละเอียดสาขาของผู้ดูแลระบบ (Admin เฉพาะสาขาตัวเอง) | หน้า 49–52, รูปภาพที่ 65–68 | [14-admin-branch.md](14-admin-branch.md) | **implement แล้ว** (FE-71…FE-76) — ขอบเขตขยายแล้ว 2026-10-15 · ใช้ util/API ของหน้า 09 ซ้ำ · Gap ใช้ค่าที่แนะนำ |
| 16 | หน้าดูรายละเอียดสมาชิก + ประวัติการจองรายคน (Admin) | หน้า 53–54, รูปภาพที่ 69–70 | [15-admin-members.md](15-admin-members.md) | **implement แล้ว** (FE-77…FE-80) — ขอบเขตขยายแล้ว 2026-10-15 · Gap ใช้ค่าที่แนะนำ · **เมนู admin ครบ 5 เมนู** |
| 17 | หน้าข้อมูลส่วนตัว + เปลี่ยนรหัสผ่าน (Member) | หน้า 18–19, รูปภาพที่ 25–26 | [16-member-profile.md](16-member-profile.md) | **implement แล้ว** (FE-81…FE-85) 2026-12-08 · Gap ใช้ค่าที่แนะนำ (ซ่อนช่องที่ backend ไม่มี field, ไม่มีปุ่มกล้อง, เพิ่มช่องรหัสผ่านปัจจุบัน) · ยังไม่ตรวจในเบราว์เซอร์ |
| 18 | หน้าประวัติการจองห้องพัก (Member) | หน้า 19, รูปภาพที่ 27 | [17-member-bookings.md](17-member-bookings.md) | **implement แล้ว** (FE-86…FE-90) 2026-12-08 · Gap ใช้ค่าที่แนะนำ · ยังไม่ตรวจในเบราว์เซอร์และยังไม่ได้เทสกับใบจองจริง |
| 19 | หน้าจองห้องพัก + ชำระเงิน / อัปโหลดสลิป (Member) รายวัน + รายเดือน | หน้า 28–35, รูปภาพที่ 39–46 | [18-member-booking-payment.md](18-member-booking-payment.md) | **implement แล้ว** (FE-91…FE-97) 2026-12-08 · Gap ใช้ค่าที่แนะนำ · ต้องตั้ง `REACT_APP_BANK_*` เลขบัญชีจริง · ยังไม่ตรวจในเบราว์เซอร์และยังไม่ได้จองจริง |

อัปเดตตารางนี้ทุกครั้งที่เปิดดู prototype หน้าใหม่แล้วแตก task เพิ่ม

## สถานะการ implement Homepage (2026-08-15)

โค้ดจริงอยู่ที่ `frontend/` (Create React App เดิม — ไม่ได้เปลี่ยน build tool) ครบทั้ง FE-00–FE-07:

- `src/api/`, `src/hooks/useBranches.js` — เชื่อม `GET /api/v1/branches` จริง (curl ทดสอบกับ backend ที่รันอยู่แล้วก่อนเขียนโค้ด)
- `src/components/layout/` (Header + Footer), `src/components/home/` (Hero, Facilities, Branches, StayType, CTA)
- `src/routes/AppRoutes.jsx` — route Guest ครบ 7 เส้นทาง หน้าที่ยัง "รอ" ใช้ `ComingSoonPage` กันพัง ไม่ error
- ตรวจแล้ว: `npm test` ผ่าน (2/2), `npm run build` compile สำเร็จไม่มี warning, responsive ตรวจจริงที่ 390/820/1440px ผ่านครบ (ใช้ Chrome DevTools Protocol ตั้ง mobile viewport จริง ไม่ใช่แค่ resize หน้าต่าง), ตรวจ git diff แล้วไม่มีไฟล์ backend ถูกแก้
- Gap ที่ต้องตัดสินใจต่อ (ไม่บล็อกการใช้งาน แต่ควรรู้): `Branch.cover_image_url` และ `RoomType.image_url` ยังว่างเปล่าทุกรายการในข้อมูลจริง (ยังไม่มีการอัปโหลดรูป) หน้าเว็บ fallback เป็น placeholder ไอคอนอาคารไปก่อน

## สถานะการ implement Branches List + Detail + Map (2026-08-15)

ครบทั้ง FE-08–FE-13 ตามที่ระบุใน [02-branches.md](02-branches.md):

- `src/components/branch/` (BranchListRow, BranchGallery, BranchMapPanel, OtherBranchesSidebar, BranchInfoCard, BranchAmenitiesCard, NearbyPlacesSection), `src/components/icons/amenityIconMap.js` (ครบ 12 icon จริงจาก `GET /api/v1/amenities` + fallback)
- `src/utils/branchChips.js`, `branchStay.js`, `nearbyPlaces.js`, `mapEmbed.js` — logic ตามกฎใน Gap ของ `02-branches.md` (เช็ค key หายไม่ใช่ค่า 0, ห้ามเดาตัวเลขที่ไม่มี field รองรับ)
- เชื่อมจริง: `GET /api/v1/branches` (list + sidebar "สาขาอื่น"), `GET /api/v1/branches/:branchID` (detail, แยกข้อความ 400 "รหัสสาขาไม่ถูกต้อง" กับ 404 "ไม่พบสาขาที่ต้องการ")
- Deep-link `/branches/:id/map` ทำงานถูกต้อง (tab แผนที่ active ทันทีไม่ต้องกด) — ตรวจผ่าน screenshot จริง
- ตรวจแล้ว: `npm test` ผ่าน, `npm run build` compile สำเร็จไม่มี warning, responsive จริงที่ 390/820/1440px ผ่านครบ (CDP mobile viewport), backend ไม่ถูกแก้

**เรื่องรูปภาพที่ต้องรู้**: มีรูปจริง (ไม่มีลายน้ำ) อยู่ใน `src/assets/45/` และ `src/assets/bk/` ใช้แสดงเป็น gallery/cover ของ 2 สาขานั้นแล้ว — ส่วน `src/assets/ckp/` (เจริญกรุงเพลส) **ทั้ง 4 ไฟล์มีลายน้ำ "RentHub.in.th Verifiled Photo" ติดอยู่** (รูปจากเว็บ listing เจ้าอื่น ไม่ใช่รูปของธุรกิจนี้เอง) โค้ดจึง**ตั้งใจไม่ใช้ไฟล์ชุดนี้** ปล่อยให้ตกไปที่ placeholder ไอคอนแทน — ไม่ได้ลบไฟล์ทิ้งเผื่อต้องตรวจสอบ/เปลี่ยนเอง แต่ห้ามเอาขึ้นเว็บจริงตามที่เป็นอยู่ (มีความเสี่ยงเรื่องลิขสิทธิ์/แบรนด์คู่แข่งปนอยู่ในเว็บของเราเอง) ต้องหารูปจริงของสาขานี้มาแทนก่อนขึ้นโปรดักชัน

## สถานะการ implement Room Search (2026-08-15)

ครบทั้ง FE-14–FE-18 ตามที่ระบุใน [03-room-search.md](03-room-search.md):

- `src/components/room-search/` (FilterDropdown, BranchFilterDropdown, SelectFilterDropdown, DateFilterDropdown, FilterBar, RoomResultCard, GuestBookingModal), `src/components/common/Pagination.jsx`
- `src/hooks/useRoomSearch.js`, `src/utils/roomChips.js`, `src/utils/calendar.js` — mapping วันที่/chip ตามกฎใน Gap ของ `03-room-search.md` (ปฏิทินวันเดียว → ส่งเป็น check_in ตอน daily / move_in_date ตอน monthly เท่านั้น, chip ใช้แค่ field จริงที่มี + join amenities จากสาขา)
- เชื่อมจริง: `GET /api/v1/rooms/search` (filter branch/stay_type/วันที่ + pagination), `GET /api/v1/branches` (join amenities + สร้าง filter สาขา)
- Modal ข้อจำกัด Guest (`GuestBookingModal`) ทำงานตาม docs/c.md ข้อ 19 — ยังไม่ login กด "จองเลย" เห็น modal, login แล้วพาไป `/rooms/:roomID` (placeholder ใหม่ ยังไม่แตก task)
- ตรวจแล้ว: `npm test` ผ่าน, `npm run build` compile สำเร็จไม่มี warning, ตรวจ dropdown/modal ทั้ง 3 ตัวด้วย screenshot จริง (คลิกจริงผ่าน CDP ไม่ใช่แค่ดู CSS) ทั้ง desktop และ mobile (390px), backend ไม่ถูกแก้

## สถานะการ implement Login / Register (2026-09-08)

ครบทั้ง FE-21–FE-25 ตามที่ระบุใน [05-login-register.md](05-login-register.md):

- `src/api/authApi.jsx` (register/login/logout), `src/utils/authValidation.js` (mirror กฎ validate ของ backend), `src/utils/authStorage.jsx` เพิ่ม event `onAuthChange` ให้ component อื่นรู้ทันทีว่า login/logout เปลี่ยนสถานะ (ไม่ต้อง reload), `src/hooks/useAuthState.js`
- `src/components/auth/` ใหม่ (`AuthCard`, `AuthInput` มี toggle แสดง/ซ่อนรหัสผ่านในตัว, `AuthForm.css`) ใช้ร่วมกันทั้ง Login/Register, ไอคอนใหม่ 4 ตัวใน `src/components/icons/index.jsx` (`IconMail`, `IconLockClosed`, `IconEye`/`IconEyeOff`, `IconUser`)
- เชื่อมจริง: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout` — **เจอ gap สำคัญตอน curl จริง**: response จริงห่อด้วย `{ data: {...} }` ต่างจากตัวอย่าง schema เปล่า ๆ ใน `docs/openapi.yaml` (ตรงกับ pattern ที่ `branchApi`/`useBranches` เดิมก็ต้อง unwrap `.data` เหมือนกันอยู่แล้ว) แก้โค้ดให้ unwrap ถูกจุดแล้ว
- `Header.jsx` สลับปุ่ม login/register เป็นปุ่ม "ออกจากระบบ" ปุ่มเดียวเมื่อ login อยู่ (ตาม Gap ที่ตกลงไว้ในไฟล์ task — ไม่มี dropdown เมนูสมาชิกเพราะเข้าข่าย Member area ที่ห้ามทำ)
- ตรวจแล้วด้วย browser จริง (Playwright) ต่อ backend ที่รันอยู่จริง ไม่ mock: สมัครสมาชิกจริงสำเร็จ → token เก็บถูกคีย์ → header เปลี่ยนเป็น "ออกจากระบบ" ทันที → logout แล้ว token ถูกลบ → login ซ้ำด้วยบัญชีเดิมสำเร็จ → เข้า `/login` ซ้ำตอน login อยู่แล้ว redirect กลับหน้าแรกอัตโนมัติ → รหัสผ่านผิดโชว์ข้อความจาก backend จริง ("อีเมลหรือรหัสผ่านไม่ถูกต้อง") → สมัครอีเมลซ้ำโชว์ field error ใต้ช่องอีเมลจริง ("อีเมลนี้ถูกใช้งานแล้ว") → ยืนยันรหัสผ่านไม่ตรงกันถูกกันไว้ฝั่ง client ก่อนยิง request จริง
- `npm run build` compile สำเร็จไม่มี warning, `eslint` ทั้ง `src/` ผ่านสะอาด, responsive จริงที่ 390/1280px ไม่มี horizontal scroll ทั้ง Login/Register, backend ไม่ถูกแก้
- **[ตกไปแล้ว 2026-09-10]** ลิงก์ "ลืมรหัสผ่าน?" → `/contact` — ตอนนี้ `docs/SPEC.md` AC-23 รับ "ลืมรหัสผ่าน" เข้า scope
  และมี `POST /auth/forgot-password` + `POST /auth/reset-password` ใน `docs/openapi.yaml` แล้ว
  ต้องเปลี่ยนลิงก์เป็น `/forgot-password` และทำหน้าใหม่ 2 หน้า (ยังไม่ได้แตก task)
- การตัดสินใจตาม Gap ในไฟล์ task: ลิงก์ "ลืมรหัสผ่าน?" พาไปหน้า `/contact` (ไม่มี endpoint จริงให้เชื่อม), checkbox "จดจำฉัน" ยังไม่ผูก logic (token เก็บ `localStorage` เสมอเหมือนเดิม), หลัง login/register สำเร็จ redirect กลับหน้าแรกเสมอ (ยังไม่ทำ "จำหน้าที่มาจาก")

## สถานะการ implement Login ของ Admin / Super Admin (2026-09-22)

ครบทั้ง FE-26–FE-29 ตามที่ระบุใน [06-admin-login.md](06-admin-login.md) — **ขอบเขตถูกขยายแล้ว** (ผู้ใช้อนุมัติ)
อัปเดต `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` ให้ตรงกันแล้วว่าทำได้เฉพาะ "หน้า login + redirect ตาม role + guard"
ส่วนหน้าแดชบอร์ด/หน้าจัดการหลัง login **ยังห้ามทำ** เป็น placeholder ไปก่อน

- แยก layout เป็น `GuestLayout` (header เมนูเต็ม + footer เดิม) กับ `AdminAuthLayout` (`AuthHeader` โลโก้อย่างเดียว ไม่มี footer ตามภาพ 51) — `App.js` เหลือแค่ `BrowserRouter` + `AppRoutes`
- `src/pages/admin/AdminLogin/AdminLoginPage.jsx` reuse `AuthCard`/`AuthInput`/`AuthForm.css`/`authApi`/`authValidation` จาก FE-21 ทั้งหมด ไม่สร้าง component หรือระบบ auth ชุดใหม่
- `authStorage` เก็บ `user` (role) เพิ่มจาก token เพื่อให้ redirect/guard รอด reload · `utils/roleRoutes.js` แมป role → ปลายทาง ตามที่ `docs/openapi.yaml` (UserRole) กำกับไว้เอง · `components/auth/RequireRole.jsx` กัน route โซนผู้ดูแล
- เชื่อมจริง: `POST /api/v1/auth/login` (endpoint เดียวทุกบทบาทตาม spec) — **ไม่มี endpoint admin login แยก และไม่ได้สร้างใหม่**
- ตรวจด้วย browser จริงกับบัญชี seed จริงทั้ง 3 บทบาท: `superadmin` → `/superadmin` · `admin` → `/admin` · `admin` เข้า `/superadmin` ถูกเด้งกลับ `/admin` · `member` ที่ประตู admin ถูกปฏิเสธพร้อมข้อความ และ **token ถูกล้างทิ้งไม่เหลือค้าง** · เข้า `/admin` ตอนยังไม่ login เด้งไป `/admin/login` · รหัสผ่านผิดโชว์ข้อความจาก backend จริง · หน้า Guest ยังมี nav + footer เหมือนเดิม · ไม่มี console error
- `npm test` ผ่าน (2/2), `npm run build` ไม่มี warning, `eslint` สะอาด, responsive 390/820/1440px ไม่มี horizontal scroll, ไม่มีไฟล์ backend ถูกแก้
- การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำไว้ในไฟล์ task): URL = `/admin/login` · subtext เปลี่ยนเป็น "สำหรับผู้ดูแลระบบและหัวหน้าผู้ดูแลระบบ" (ของเดิมใน prototype เป็นข้อความของ Guest ที่ก็อปค้างมา) · member ที่ล็อกอินผิดประตูถูกปฏิเสธ · "ลืมรหัสผ่าน" เป็นข้อความบอกให้ติดต่อหัวหน้าผู้ดูแล (ไม่ใช่ลิงก์ เพราะไม่มี endpoint รองรับ) · "จดจำฉัน" เป็น UI เฉย ๆ เหมือนฝั่ง Guest

## สถานะการ implement แดชบอร์ดหัวหน้าผู้ดูแลระบบ (2026-09-22)

ครบทั้ง FE-30–FE-34 ตามที่ระบุใน [07-superadmin-dashboard.md](07-superadmin-dashboard.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` ให้ตรงกันแล้วว่าอนุญาต**เฉพาะแดชบอร์ดของ superadmin**
ส่วนหน้าจัดการผู้ดูแล/จัดการสาขา/activity log เต็มหน้า และแดชบอร์ดของ role admin **ยังห้ามทำ**

- `components/layout/AdminShell.jsx` + CSS — layout ที่ 3 ของโปรเจกต์ (sidebar ซ้าย + `<Outlet/>` ขวา)
  ต่อจาก `GuestLayout` และ `AdminAuthLayout` · ไอคอนเมนูใหม่ 6 ตัวใน `components/icons/index.jsx`
- `api/adminApi.jsx` + `hooks/useAdminDashboard.js` — ยิง `GET /api/v1/admin/dashboard` **ครั้งเดียวได้ทั้งหน้า**
  (ทั้งการ์ดสรุปรายสาขาและกิจกรรมล่าสุด ไม่ต้องยิง `/admin/activity-logs` ซ้ำ)
- `utils/activityLog.js` — แปล `ActivityAction` เป็นไทยครบทั้ง 28 ค่าใน enum + fallback เป็นค่าดิบ,
  แปล `ActorRole`, ประกอบข้อความและ format เวลาแบบ `YYYY-MM-DD HH:mm` ตามภาพ 52
- `pages/superadmin/Dashboard/SuperAdminDashboardPage.jsx` + CSS — หัวข้อ + วันที่ไทย พ.ศ. (วันที่ปัจจุบัน
  ฝั่ง client เพราะ API ไม่มี field นี้), การ์ดสรุปรายสาขา 3 ช่อง/ใบ, กล่องกิจกรรมล่าสุด
- ตรวจด้วย browser จริงกับ backend จริง (บัญชี seed `super@wisetsuk.com`): sidebar โชว์ชื่อ-role จริงจาก
  `authStorage` · การ์ด 3 สาขาพร้อมตัวเลขตรงกับ response ที่ curl ได้ (เลข 0 แสดงเป็น "0" จริง) ·
  กิจกรรมล่าสุด 10 รายการแปลเป็นไทยถูกต้อง · เมนูทั้ง 4 กดได้จริง active state ถูก · Logout ล้าง token+user
  แล้วเข้า `/superadmin` ซ้ำไม่ได้ · **E2E ครบ 4 สถานะ**: loading (skeleton), error + ปุ่มลองใหม่ (กดแล้วกลับมาได้จริง),
  empty (ทั้ง branches ว่างและ activities ว่าง), success · ไม่มี console/page error
- `npm test` ผ่าน (2/2), `npm run build` ไม่มี warning, `eslint` สะอาด, responsive 390/820/1440px ไม่มี
  horizontal scroll (จอแคบ sidebar กลายเป็นแถบบนเลื่อนแนวนอน — prototype ไม่มีภาพ mobile ของหน้านี้
  บันทึกเหตุผลไว้ในคอมเมนต์ CSS แล้ว), ไม่มีไฟล์ backend ถูกแก้
- Gap ที่ยังค้าง: ข้อความกิจกรรมในภาพลงท้าย "รายวัน" แต่ `ActivityLog` ไม่มี field ประเภทการเข้าพัก
  จึงไม่ได้ใส่ (ต้องขอ backend เพิ่ม field ถ้าอยากได้) · ใช้ `actor_role + branch_name + action` ตามรูปแบบในภาพ
  ทั้งที่ `actor_name` ก็มีใน response (ถ้าทีมอยากโชว์ชื่อคนด้วย แก้ที่ `formatActivityText` จุดเดียว)

## สถานะการ implement หน้าจัดการผู้ดูแลระบบ (2026-09-22)

ครบทั้ง FE-35–FE-39 ตามที่ระบุใน [08-superadmin-staff.md](08-superadmin-staff.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: หน้าจัดการสาขา / activity log เต็มหน้า / แดชบอร์ดของ admin

- `api/superadminApi.jsx` (listStaff/listAllBranches/createStaff/updateStaff/deleteStaff) + `hooks/useStaffList.js`
  (ยิง staff + branches คู่กันด้วย Promise.all → loading/error/refetch ชุดเดียวคุมทั้งหน้า และคำนวณ "สาขาที่ยังว่าง" ให้)
- `pages/superadmin/Staff/` — `StaffPage` (ตาราง 4 คอลัมน์ + badge Superadmin + ปุ่มลบไม่ขึ้นในแถวที่ลบไม่ได้),
  `StaffFormModal` (ใช้ร่วมกันทั้งเพิ่ม/แก้ไข), `ConfirmDeleteModal`
- **ข้อสรุปเรื่องสิทธิ์สาขา (ทีมเคาะ)**: prototype วาดเป็น checkbox หลายสาขา แต่ backend รับ `branch_id`
  เดี่ยวและหนึ่งสาขามีผู้ดูแลได้คนเดียว → implement เป็น **radio เลือกสาขาเดียว** + disable สาขาที่มีผู้ดูแลแล้ว
  (บอกชื่อคนที่ดูแลอยู่) + แก้ข้อความใต้กล่องให้ตรงความจริง · **superadmin = ทุกสาขา** ซ่อนกล่องเลือกสาขา
  และไม่ส่ง `branch_id` ตามที่ spec กำหนด (ตรวจ payload จริงแล้วไม่มี `branch_id` หลุดไป)
- 🔴 **เจอ spec ไม่ตรงกับโค้ด backend**: `docs/openapi.yaml` เขียนว่า `DELETE /superadmin/staff/{id}` เป็น
  "soft delete" แต่โค้ดจริง (`account/repository.go`) คือ `DELETE FROM users ...` = **ลบถาวร**
  → แก้ข้อความ confirm ให้บอกตามจริงว่าลบถาวรกู้คืนไม่ได้ · **ควรแจ้งทีม backend แก้ description ใน spec**
- ตรวจด้วย browser จริงกับ backend จริงครบทุก flow: ตาราง 4 แถวตรงกับ API · เพิ่มตอนทุกสาขาเต็ม → ปุ่มบันทึก
  disabled + เตือนล่วงหน้า (ไม่ปล่อยให้เจอ 422) · แก้ไข superadmin → ไม่มีกล่องสาขาและ payload ไม่มี `branch_id` ·
  client validation (เบอร์โทร 9-10 หลัก) · confirm แล้วกดยกเลิก → ไม่มี DELETE ถูกยิง ·
  **วงจร CRUD เต็ม: ลบ admin → สาขาว่าง 1 → เพิ่มคนใหม่สำเร็จ (4 แถว) → ลบบัญชีทดสอบ** ·
  E2E ครบ 4 สถานะ (loading/empty/error+ปุ่มลองใหม่/success) · ไม่มี console error
- **ข้อมูล seed ถูกกู้คืนเรียบร้อยหลังทดสอบ** ด้วย `docker compose run --rm seed` — ยืนยันว่า
  `adminpracha@wisetsuk.com` กลับมาอยู่ brn-001 และ login ได้ตามเดิม (ทำได้เพราะ delete เป็นการลบแถวจริง
  seed จึง insert กลับได้ ไม่ติด `ON CONFLICT`)
- `npm test` ผ่าน (2/2), `npm run build` ไม่มี warning, `eslint` สะอาด, responsive 390/820/1440px ไม่มี
  horizontal scroll (ตารางเลื่อนแนวนอนในกรอบตัวเองบนจอแคบ, modal พอดีจอ), ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement หน้าจัดการสาขา (2026-10-01)

ครบทั้ง FE-40–FE-46 ตามที่ระบุใน [09-superadmin-branches.md](09-superadmin-branches.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: activity log เต็มหน้า / แดชบอร์ดและหน้าจัดการของ role admin

- `api/client.jsx` รองรับ body เป็น `FormData` (multipart อัปโหลดรูป) · `api/superadminApi.jsx` เพิ่ม 5 ฟังก์ชันเขียนสาขา (ส่ง `branch_id` ทาง query ทุกเส้น)
- `utils/branchEdit.js` (+ `branchEdit.test.js` 7 เทส) — `buildUpdateBranchPayload` merge จาก `Branch` เดิมกันข้อมูลที่ไม่มีในฟอร์มถูกล้าง,
  `parseDetailsForm` (กฎเดียวกับ backend), จัดกลุ่ม/รวม nearby ทุกหมวด, ตรวจไฟล์รูป
- `hooks/useAllBranches.js` (`useAllBranches`, `useBranchForEdit` — หาสาขาจาก `GET /superadmin/branches` เพราะไม่มี GET เดี่ยว)
- `pages/superadmin/Branches/` (ภาพ 56) · `pages/superadmin/BranchEdit/` (ภาพ 57: การ์ด 4 ใบ + ปุ่มบันทึกท้ายหน้า)
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: การ์ดเป็นโหมดอ่านจนกด "แก้ไขข้อมูล" (ปุ่มกลายเป็น "ยกเลิกแก้ไข") · "บันทึก" ท้ายหน้ายิงเฉพาะการ์ดที่แก้
  ทีละเส้น (รายละเอียด → สิ่งอำนวยฯ → สถานที่ → รูป) หยุดที่เส้นแรกที่ error แล้วสรุปว่าอะไรบันทึกแล้ว/ไม่สำเร็จ/ยังไม่ได้บันทึก ·
  "ยกเลิก" confirm ถ้ามีการแก้ค้างแล้วกลับหน้ารายการ · ตัดช่อง "ที่จอดรถ" · เงินประกันเป็นตัวเลข · amenities แสดงครบ 24 ·
  nearby มีปุ่มเพิ่ม/ลบแถว · รูปแสดง grid + ลบได้ · ข้อความ dropzone เป็น "รูปสาขา" รองรับ JPG/PNG/WEBP · ไม่ทำรูปปก
- 🔴 **เจอจริงตอน E2E: ลำดับสาขาสลับหลังแก้ไข** — ทุกสาขามี `created_at` เท่ากัน (seed ใน transaction เดียว) และ backend
  `ORDER BY created_at` ไม่มีตัวตัดสินเสมอ → สาขาที่เพิ่งแก้กระโดดไปท้าย · หน้า superadmin เรียงซ้ำด้วย `created_at, id` แล้ว
  แต่ **หน้า Guest (`GET /branches`) ยังสลับลำดับได้** — ควรแจ้ง backend เติม `, id` ใน ORDER BY (หรือให้ frontend Guest เรียงเองด้วย)
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง 47 จุด: list/หน้าแก้ไขครบ loading/empty/error+ลองใหม่/success/not-found ·
  422 จริงจาก backend (ดัดแปลง body ข้าม client check): `floor_count=0` ขึ้นใต้ช่อง, nearby ขึ้น "รายการที่ N ยังไม่ได้กรอกชื่อสถานที่" ·
  409 amenities ขึ้นข้อความ + ให้กดบันทึกซ้ำแล้วกู้คืนได้จริง · 400 ไฟล์ปลอม .png · อัปโหลด 201 / ลบ 204 ·
  payload รายละเอียดมี name/tagline/description/email/map_url/advance_payment/contract_fee ครบ ไม่มี `cover_image_url` ·
  nearby แก้หมวดเดียวส่งครบทุกหมวด · บันทึกหลายการ์ดแล้วการ์ดกลาง 500 → การ์ดแรกบันทึก การ์ดถัดไปไม่ถูกยิง ·
  responsive 390/820/1440px ไม่มี horizontal scroll
- **ข้อมูลจริงถูกคืนค่าหลังทดสอบ** (backup ก่อนเทส แล้ว PUT กลับ + ลบรูปทดสอบ ตรวจ diff ทั้ง 3 สาขาตรงกับ backup) —
  `docker compose run --rm seed` ใช้คืนค่าสาขาไม่ได้เพราะ seed เป็น `ON CONFLICT DO NOTHING`
- ข้อจำกัด: `BrowserRouter` ไม่ใช่ data router จึงกันการกดเมนู sidebar ตอนมีการแก้ค้างไม่ได้ (กันได้แค่ปุ่ม "ยกเลิก" + ปิด/รีโหลดแท็บ)
- `npm test` ผ่าน (9/9), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement หน้า Activity Log (2026-10-01)

ครบทั้ง FE-47–FE-51 ตามที่ระบุใน [10-superadmin-activity-logs.md](10-superadmin-activity-logs.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว · เมนู superadmin ครบทั้ง 4 หน้า **ยังห้ามทำ**: แดชบอร์ด/หน้าจัดการของ role admin

- `api/adminApi.jsx` → `listActivityLogs` · `hooks/useActivityLogs.js` (ค่าคงที่ `ACTIVITY_ACTOR_ROLE = "admin"` — เปลี่ยนจุดเดียวถ้าทีมอยากเห็นทุกบทบาท)
- `pages/superadmin/ActivityLogs/` — แถบค้นหา + dropdown สาขา (ใช้ `FilterDropdown` เดิม panel ชิดขวา) + ตาราง 4 คอลัมน์ + `Pagination` (ซ่อนเมื่อหน้าเดียว)
- `utils/activityLog.js` เติม `room.add_image` / `room.delete_image` ครบ 29 action แล้ว (กล่องกิจกรรมล่าสุดในแดชบอร์ดได้ผลไปด้วย)
- เมนู sidebar เปลี่ยนเป็น "Activity Log" ตามภาพ 58 · เพิ่ม `IconSearch`
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: กรอง `actor_role=admin` ตายตัว · IP ใช้ `ip_address` จริง · รหัสแสดงตัวใหญ่ (`LOG-008`) ·
  placeholder บอกตามจริงว่าค้นได้แค่ชื่อ/สาขา/รหัสรายการ · debounce 400ms · ตัวกรองอยู่ใน URL (`?branch_id=&search=&page=`) ·
  `page` ผิดรูปแบบใน URL ถูกแก้เป็น 1 ก่อนยิง · ไม่แสดง `detail`
- เพิ่มจากที่ task ระบุ: เปิด `?page=` เกินจำนวนหน้า → "ไม่มีรายการในหน้านี้" + ปุ่มกลับหน้าแรก · error ตอนมีตัวกรอง (เช่น 400 จาก `?branch_id=abc`)
  มีปุ่ม "ล้างตัวกรอง" ข้างปุ่มลองใหม่ เพราะลองใหม่กี่ครั้งก็ได้ 400 เหมือนเดิม
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง 33 จุด ผ่านครบ 2 รอบติดกัน: success ตรงกับ curl (4 แถว admin เรียงใหม่สุดก่อน) ·
  loading / error + ลองใหม่ / empty / 401 ขึ้นข้อความจาก backend · pagination หน้า 2 ได้แถวต่างจริง + ปุ่ม back ของ browser ย้อนได้ ·
  ค้นด้วยชื่อสาขาและ `entity_id` ได้ผลตรง, พิมพ์รัวยิง request ครั้งเดียว, ค้นไม่เจอแยก empty กับไม่มีข้อมูล, รีโหลดแล้วคำค้นยังอยู่ ·
  กรองสาขาได้แถวเดียวตรงสาขา, ใช้ร่วมกับคำค้นได้, คลิกข้างนอกปิด dropdown · `?branch_id=abc` ขึ้น 400 เป็นภาษาคน + ล้างตัวกรองแล้วกลับมา ·
  โหลดรายชื่อสาขาไม่ได้หน้ายังใช้งานได้ · responsive 390/820/1440px ไม่มี horizontal scroll และ dropdown ไม่ล้นจอ · ไม่มี page error
- ข้อมูลทดสอบ: ล็อกอินบัญชี admin ทั้ง 3 สาขาคนละครั้งเพื่อให้มี log ครบทุกสาขา (เพิ่มแถว `auth.login` เท่านั้น ไม่แก้ข้อมูลอื่น) ·
  pagination เทสด้วยการเขียน `page_size=2` ทับใน request (ไม่ได้สร้าง log 20+ แถว)
- `npm test` ผ่าน (9/9), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement แดชบอร์ดผู้ดูแลระบบ (role admin) (2026-10-14)

ครบทั้ง FE-52–FE-56 ตามที่ระบุใน [11-admin-dashboard.md](11-admin-dashboard.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: หน้าจัดการของ role admin (จัดการการจอง / ห้องพัก / รายละเอียดสาขา / สมาชิก)

- `components/layout/AdminShell.jsx` — เมนูตาม role (`MENU_BY_ROLE`: superadmin 4 เมนูเดิม, admin 5 เมนูตามภาพ 60) ·
  sidebar admin โชว์ "ผู้ดูแล" (label แยก ไม่แก้ `ROLE_LABELS` กลาง) + `branch_name` จาก `authStorage`
- `components/admin/StatTile.jsx` + CSS — ดึงออกจากแดชบอร์ด superadmin ให้ทั้ง 2 หน้าใช้ตัวเดียวกัน · `utils/todayThai.js` ใช้ร่วมเช่นกัน
- `api/adminApi.jsx` → `listAdminBookings` · `hooks/useLatestBookings.js` (`LATEST_BOOKINGS_LIMIT = 5`, ไม่ส่ง `branch_id`)
- `utils/bookingFormat.js` (+ `bookingFormat.test.js` 5 เทส) — สถานะ 4 ค่า + ประเภท + วันที่ `DD-MM-YYYY` ตามเวลาไทย + ราคา `฿`
- `pages/admin/Dashboard/AdminDashboardPage.jsx` + CSS — การ์ด 3 ใบ (`branches[0]` จาก `GET /admin/dashboard` ผ่าน hook เดิม) +
  ตาราง "รายการจองล่าสุด" · **state การ์ดกับตารางแยกกัน** (พังส่วนหนึ่งอีกส่วนยังแสดง, ลองใหม่ยิงเฉพาะเส้นที่พัง)
- route `/admin` ย้ายมาใต้ `AdminShell` + placeholder 4 เส้น (`/admin/bookings|rooms|branch|members`) · `ComingSoonPage` รับ `backTo/backLabel`
  (ในโซน admin ปุ่มเป็น "กลับแดชบอร์ด")
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: ไม่มี badge "ปฏิเสธ" (backend ไม่มีสถานะนี้) — `pending_payment` = "รอชำระเงิน" (เทา),
  `awaiting_review` = "รอตรวจสอบ" (เหลือง), `approved` = "อนุมัติ" (เขียว), `cancelled` = "ยกเลิก" (แดง) · 5 แถว · วันที่จอง = `created_at`
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **50 จุดผ่านครบ**: สร้างใบจองทดสอบครบ 4 สถานะในสาขาประชาอุทิศ + 1 ใบสาขาบางแค
  → การ์ด `1/1`, `2/3`, `1/4` ตรงกับ curl · ตาราง 4 แถวเรียงใหม่สุดก่อน ข้อมูลทุกช่องตรง และใบสาขาอื่นไม่โผล่ ·
  request ไม่มี `branch_id` · loading (skeleton) / error แยกส่วน + ลองใหม่ / empty / เลข 0 / 401 ข้อความจาก backend ·
  guard (ยังไม่ login, admin ↔ superadmin เด้งกลับหน้าตัวเอง, login แล้วกลับหน้าที่ตั้งใจเข้า) · ทุกเมนู + "ดูทั้งหมด" active ถูก ·
  logout ล้าง token+user · **regression superadmin**: เมนู 4 รายการ, ป้าย "Superadmin" ไม่มีบรรทัดสาขา, การ์ด 3×3 เหมือนเดิม ·
  responsive 390/820/1440px ไม่มี horizontal scroll (ตารางเลื่อนในกรอบ ไม่ตัดบรรทัดกลางค่า) · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: ลบใบจอง/การชำระเงิน/แจ้งเตือน/activity log ที่เทสสร้าง (เทียบ baseline ที่จดก่อนเทส), คืน `rm-002` เป็น `available`
  (การอนุมัติทำให้เป็น `occupied`), reset sequence ของ id (⚠️ รอบนั้น**ลืม `booking_code_seq`** ใบถัดไปจึงเริ่มที่ `PT-006` — แก้แล้วตอนคืนค่าหลังเทส FE-57…FE-63), ลบไฟล์สลิปทดสอบ — ยืนยันด้วย curl ว่ากลับเป็น `1/1`, `3/3`, `0/0` และไม่มีใบจอง
- `npm test` ผ่าน (14/14), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement หน้าจัดการการจอง (role admin) (2026-10-14)

ครบทั้ง FE-57–FE-63 ตามที่ระบุใน [12-admin-bookings.md](12-admin-bookings.md) — ขยายขอบเขตใน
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

## สถานะการ implement หน้าจัดการห้องพัก (role admin) (2026-10-15)

ครบทั้ง FE-64–FE-70 ตามที่ระบุใน [13-admin-rooms.md](13-admin-rooms.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: หน้ารายละเอียดสาขา / สมาชิก ของ role admin

- `api/adminApi.jsx` → `listAdminRooms`, `createRoom`, `updateRoom`, `updateRoomStatus`, `deleteRoom`, `uploadRoomImage` · `api/roomApi.jsx` → `listRoomTypes`
- `hooks/useAdminRooms.js` (`useAdminRooms`, `useBranchRoomTypes` — ประเภทห้องเฉพาะสาขาตัวเอง)
- `utils/roomAdmin.js` (+ `roomAdmin.test.js` 7 เทส รวม 24/24) — ราคา `฿x/ว|ด`, ตัวเลือกอาคาร, ค่าเริ่มฟอร์ม, ตรวจฟอร์มกติกาเดียวกับ backend,
  `buildCreateRoomPayload` และ **`buildSaveRoomPayload` (merge จาก Room เดิม: ส่ง `status`/`size_sqm`/`room_type_id` เสมอ ไม่ส่ง `image_url`/`amenity_ids`/`branch_id`)**
- `pages/admin/Rooms/` — `AdminRoomsPage` (dropdown กรองใช้ `FilterDropdown` เดิม + ตาราง 7 คอลัมน์ + `<select>` สถานะในแถว + `Pagination`),
  `RoomFormModal` (เพิ่ม/แก้ไข + dropzone รูปปก), `ConfirmDeleteRoomModal` · route `/admin/rooms` แทน placeholder
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: เพิ่มช่อง "ประเภทการเข้าพัก" (backend บังคับ) และ "ประเภทห้อง (ไม่บังคับ)" · ค่าน้ำ/ไฟเติมจาก Branch จริง (17/7 ไม่ใช่ 7/17 ในภาพ) ·
  อาคาร 1…`building_count` · dropzone รับ JPG/PNG/WEBP · เพิ่มห้องแล้วอัปโหลดรูปพัง → บอก "เพิ่มห้องแล้ว แต่อัปโหลดรูปไม่สำเร็จ" และปิด modal ·
  confirm ลบบอกตามจริงว่าเลขห้องใช้ซ้ำไม่ได้และไม่ตรวจใบจอง · สถานะในแถวยิง PATCH ทันที พังแล้วคืนค่าเดิม
- 🔴 **เจอบั๊กจริงตอน E2E และแก้แล้ว**: เปลี่ยนสถานะห้องจาก dropdown ในแถว แล้วกด "แก้ไข" ห้องเดียวกัน → modal ได้ object ห้องชุดเก่า
  → PUT ส่ง `status` เก่ากลับไป **เขียนทับสถานะที่เพิ่งเปลี่ยน** (มีผู้เช่า → ว่าง) · แก้ให้ส่งสถานะล่าสุดในหน้าเข้า modal ด้วย และมีเทส E2E กันไว้แล้ว
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **67 จุด ผ่านครบ 2 รอบติดกัน** (คืนข้อมูลเป็น baseline ก่อนแต่ละรอบ):
  ตาราง 4 ห้องตรง curl ทุกช่อง, ไม่มี `branch_id`, ห้องสาขาอื่นไม่โผล่ (เทียบ admin บางแค) · กรองรายวัน/รีโหลด/back/`?stay_type=x` ·
  loading / error + ลองใหม่ / 400 + ล้างตัวกรอง / empty ทั้ง 2 แบบ / pagination (เขียน `page_size=2` ทับ) ·
  **สถานะ**: PATCH ครั้งเดียว, dropdown disabled ระหว่างยิง, curl ยืนยัน, แดชบอร์ดห้องว่างรายวัน −1, 404/403/422 คืนค่าเดิม + ภาษาคน ·
  **เพิ่ม**: ค่าตั้งต้นจากสาขา, client กันฟอร์มว่าง, 422 เลขซ้ำ/ชั้น/ราคาขึ้นใต้ช่อง, 403 จาก `branch_id` สาขาอื่น, กดรัวสร้างห้องเดียว, ทุก field ตรง curl ·
  **แก้ไข**: ห้องที่ "มีผู้เช่า" ยังเป็นมีผู้เช่าหลังบันทึก, `room_type_id`/`size_sqm`/`image_url` ไม่หาย, 422 เลขซ้ำ, 404, คำเตือนเปลี่ยนประเภท ·
  **รูป**: PNG/JPEG/WEBP อัปโหลดจริงได้ `/files/ast-…` เปิดได้ content-type ถูก, ไฟล์ปลอมได้ 400 จริง, >5MB ถูกกัน, ไม่เลือกรูปแล้วรูปเดิมไม่หาย ·
  **ลบ**: ยกเลิกไม่ยิง, 404/403, กดรัวลบครั้งเดียว, เพิ่มเลขเดิมซ้ำได้ 422 ตามที่ confirm เตือน · responsive 390/820/1440px รวม modal · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: dump `rooms`/`room_images`/`room_amenities` หลังคืนค่า **ตรงกับ baseline ทุกแถว** (ลบห้องทดสอบจริง ไม่ใช่ soft delete),
  assets = 0, activity log = 4, `rooms_id_seq` = 10 และ sequence อื่นยังไม่ถูกใช้
- `npm test` ผ่าน (24/24), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement หน้ารายละเอียดสาขา (role admin) (2026-10-15)

ครบทั้ง FE-71–FE-76 ตามที่ระบุใน [14-admin-branch.md](14-admin-branch.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว **ยังห้ามทำ**: หน้าสมาชิกของ role admin (เมนูสุดท้ายที่ยังเป็น placeholder)

- **ใช้ของหน้า 09 ซ้ำ**: `buildUpdateBranchPayload` / `DETAIL_FIELDS` / `parseDetailsForm` / `groupNearbyForEdit` / `flattenNearbyGroups` / `validateImageFile`,
  ฟังก์ชันเขียนสาขา 5 ตัวใน `api/superadminApi.jsx` (ส่ง `branchId = undefined` → ไม่มี `branch_id` ใน query), `EditCard`/`EditToggle`, `BranchEdit.css`
- ย้ายข้อความโหมดอ่านของการ์ดรายละเอียดไปเป็น `branchDetailItems` ใน `utils/branchEdit.js` (ใช้ร่วม 2 หน้า) + เพิ่ม `cleanNearbyRows` (+2 เทส รวม 26/26)
- `hooks/useAdminBranch.js` — `GET /branches/{user.branch_id}` + `GET /amenities` (ไม่ยิงถ้าบัญชีไม่มี `branch_id`)
- `pages/admin/Branch/` — `AdminBranchPage` (การ์ด 4 ใบโหมดอ่าน), `BranchModal` (กรอบ modal + confirm ทิ้งการแก้), `DetailsModal` (ภาพ 66),
  `AmenitiesModal` (ภาพ 67), `NearbyModal` (ภาพ 68), `ImagesCard` · route `/admin/branch` แทน placeholder
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: modal แยกต่อการ์ดบันทึกเส้นของตัวเอง · 404 สาขา = ข้อความ "สาขาอาจถูกปิดใช้งาน" ไม่มีปุ่มลองใหม่ ·
  amenities 409/500 → ไม่ปิด modal คง draft ให้บันทึกซ้ำ + โหลดค่าจริงให้การ์ด · nearby แก้รายหมวดแต่ส่งทุกหมวด, ถังขยะอันเดียวต่อแถว, ตัดแถวว่าง ·
  รูปอัปโหลดทันทีที่เลือก, "แก้ไขข้อมูล" = โหมดลบรูป (confirm ทุกครั้ง) · ไม่มีช่อง "ที่จอดรถ"
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **52 จุด ผ่านครบ 2 รอบติดกัน** (คืนข้อมูลเป็น baseline ก่อนแต่ละรอบ):
  การ์ดทุกใบตรง curl (24 amenities ติ๊ก 14, nearby 12 แถว, รูป 15) · loading / 500 + ลองใหม่ / 404 / บัญชีไม่มีสาขา (ไม่ยิง request) ·
  **รายละเอียด**: confirm ทิ้งการแก้ (กดไม่ = ยังอยู่), client กัน min>max และตึก<1, 422 จริงขึ้นใต้ช่อง, 403 จริงจาก `?branch_id=brn-002`,
  กดรัว PUT ครั้งเดียว, payload คงชื่อ/พิกัด/contract_fee/map_url/email เดิม ไม่มี `cover_image_url`, curl และหน้า Guest แสดงค่าใหม่ ·
  **amenities**: 409 → ข้อความ + draft อยู่ + โหลดสาขาใหม่, 403, บันทึกซ้ำสำเร็จ ids ไม่ซ้ำ ·
  **nearby**: client กันแถวไม่มีชื่อพร้อมเลขแถว, 422 จริง (และตรวจว่าข้อมูลไม่หายเพราะ backend ตรวจก่อนเขียน), แก้โรงพยาบาลแล้วสถานศึกษา/ห้างฯ ยังครบเรียงเดิม ·
  **รูป**: >5MB ถูกกัน, ไฟล์ปลอมได้ 400 จริง, อัปโหลด PNG จริง, ยกเลิก confirm ไม่ลบ, 404 ลบรูป → โหลดใหม่, ลบรูปที่อัปโหลดจริง ·
  ทุก request เขียนไม่มี `branch_id` · responsive 390/820/1440px ทั้งหน้าและ modal 3 แบบ · **regression หน้าแก้ไขสาขาของ superadmin ยังใช้ได้** · ไม่มี console/page error
- ⚠️ **รอบทดสอบแรก script เทสลบรูปเดิมของสาขาไป 1 รูปโดยไม่ตั้งใจ** (เล็ง "รูปสุดท้าย" แต่หลังโหลดใหม่รูปที่อัปโหลดเรียงขึ้นก่อน) —
  คืนค่าจาก dump แล้ว และแก้ script ให้เล็งรูปจาก `src` ของรูปที่อัปโหลดเอง
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: dump `branches`/`branch_amenities`/`nearby_places`/`branch_images`/`assets` หลังคืนค่า **ตรงกับ baseline ทุกแถว**,
  activity log = 4, sequence กลับค่าเดิม · พบห้อง "2" (id 11) + asset `ast-001` ที่ถูกสร้างผ่านแอปหลังเทสรอบห้องพัก (ไม่ใช่ข้อมูลของการเทส) **ไม่ได้แตะ**
- `npm test` ผ่าน (26/26), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## สถานะการ implement หน้าสมาชิก (role admin) (2026-10-15)

ครบทั้ง FE-77–FE-80 ตามที่ระบุใน [15-admin-members.md](15-admin-members.md) — ขยายขอบเขตใน
`docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว · **โซน admin ไม่มีหน้า placeholder เหลือ** (เอา `ADMIN_PLACEHOLDERS` ออกจาก `AppRoutes` แล้ว)
**ยังห้ามทำ**: หน้า Member (สมาชิกฝั่งผู้ใช้) และ booking flow เต็มรูปแบบหลัง login

- `api/adminApi.jsx` → `listMembers`, `listMemberBookings` · `hooks/useAdminMembers.js` (`useAdminMembers`, `useMemberBookings` สะสมหน้าสำหรับ "โหลดเพิ่ม",
  `useRoomLookup` map `room_id` → อาคาร/ชั้น จาก `/admin/rooms` ครั้งเดียว พังแล้วคืน `{}` ไม่ทำให้ modal พัง)
- `pages/admin/Members/` — `AdminMembersPage` (ช่องค้นหา + ตาราง 5 คอลัมน์ + `Pagination` ใช้สไตล์ของหน้า Activity Log), `MemberBookingsModal` (การ์ดตามภาพ 70 + `SlipModal` เดิมซ้อนบน)
- **การตัดสินใจตาม Gap (ใช้ค่าที่แนะนำ)**: "วันเกิด" → **"วันที่สมัคร"** (`created_at`) · เบอร์ฉุกเฉิน/ความสัมพันธ์ **ย้ายจากตารางไปอยู่ในการ์ดใบจอง** ·
  อาคาร/ชั้นจาก `/admin/rooms` · วันที่ `DD-MM-YYYY` ทั้งระบบ · badge ใช้ `getBookingStatus` เดิม · มีช่องค้นหา + pagination + "โหลดเพิ่ม" ใน modal ·
  empty ใน modal บอกชื่อสาขาจริง · ระหว่างเปิดสลิปซ้อน คลิกพื้นหลัง/Esc ปิดแค่สลิป (modal ประวัติไม่ปิดตาม)
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **48 จุด ผ่านครบ 2 รอบติดกัน** และยืนยันด้วย dump ว่าการเทส**ไม่เขียนข้อมูลเลย** (หน้าอ่านอย่างเดียว):
  ทุกเมนู admin เป็นหน้าจริง · ตาราง 3 คนตรง curl (เบอร์ว่าง = `-`) · ค้นหา (พิมพ์รัวยิงครั้งเดียว, รีโหลด/back, ค้นไม่เจอ + ล้างคำค้น) ·
  pagination (เขียน `page_size=2` ทับ), `?page=abc` · loading / 500 + ลองใหม่ / 400 + ล้างคำค้น / 401 / empty ·
  **modal**: การ์ด 4 ใบตรง curl ไม่มีใบสาขาอื่น, อาคาร/ชั้นตรง `/admin/rooms`, นัด `20-10-2026 10:30`, "ยังไม่ได้นัด", วันเข้า–ออก + จำนวนคืน, ยอด + รวม,
  ผู้เข้าพัก + ฉุกเฉิน (มารดา), badge ครบ 4 สถานะ, ดูสลิปเฉพาะใบที่มีสลิปและรูปตรง `slip_url`, `/admin/rooms` พังแล้วการ์ดยังครบ (อาคาร/ชั้น `-`),
  loading / 500 + ลองใหม่ / 400, empty 2 แบบ (จองแต่สาขาอื่น / ไม่เคยจอง), โหลดเพิ่ม (`page_size=1`) ครบ 4 ใบไม่ซ้ำ, ปิดได้ 3 ทาง ·
  admin บางแคเห็นสมาชิก 3 คนเหมือนกัน แต่ประวัติเห็นแค่ใบสาขาบางแค · responsive 390/820/1440px ทั้งหน้า modal และสลิปซ้อน · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: ใบจอง/payment/notification = 0, activity log = 4, ไฟล์สลิป = 0, sequence ทั้งหมดรวม `booking_code_seq` กลับเป็นยังไม่ถูกใช้,
  ตาราง `rooms` ตรงกับ baseline ทุกแถว**รวม `updated_at`** (รอบก่อน ๆ คืนแค่ `status` จึงอาจเหลือ `updated_at` ของห้องที่การอนุมัติแตะไว้ — รอบนี้คืนตรงตัวแล้ว)
- `npm test` ผ่าน (26/26), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## Header ของสมาชิกที่ login แล้ว (2026-10-15) — ทำตามคำสั่งตรง ไม่ได้แตก task

แทนปุ่ม "ออกจากระบบ" เดิม (FE-24) ด้วยหน้าตาตาม prototype หน้า 16–17 ภาพ 23–24:
- `components/layout/UserMenu.jsx` — ปุ่ม ไอคอนคน + ชื่อจริงจาก `authStorage` + ลูกศร (ชี้ขึ้นตอนเปิด) → dropdown: ประวัติการจอง / ข้อมูลส่วนตัว / ── / **ออกจากระบบ (แดง)**
  · admin/superadmin ที่เปิดหน้า Guest เห็นเมนู "ระบบผู้ดูแล" แทนลิงก์หน้าสมาชิก
- `components/layout/LogoutConfirmModal.jsx` — modal "กดยืนยัน / เพื่อออกจากระบบ" + ยกเลิก / ยืนยัน ตามภาพ 24 (logic ออกจากระบบเดิม)
- `components/layout/NotificationBell.jsx` + `api/meApi.jsx` — กระดิ่ง (`IconBell` ใหม่) แสดงตัวเลข `unread_count` จริง ·
  prototype ไม่มีภาพกล่องแจ้งเตือน จึงทำกล่องรายการแบบเรียบ + เปิดแล้วเรียก `POST /me/notifications/read {}` (อ่านทั้งหมด —
  ไม่ใช้แบบรายการเดียวเพราะ `Notification.id` จาก backend มี prefix `usr-` ผิด ส่งไปได้ 400) · โหลดไม่ได้ header ไม่พัง
- จอแคบ: กระดิ่งอยู่บน header ข้างปุ่มเมนู · เมนูชื่อผู้ใช้กางเป็นรายการในเมนูมือถือ
- route `/bookings`, `/profile` เป็น `ComingSoonPage` ครอบ `RequireRole roles={["member"]} redirectTo="/login"` (หน้า Member ยังไม่อยู่ในขอบเขต)
- ตรวจด้วย browser จริง **30 จุด ผ่านครบ 2 รอบ** (login สมาชิก seed จริง): ยังไม่ login ปุ่มเดิม · ชื่อจริง/ลำดับเมนู/เส้นคั่น/สีแดง/ลูกศรหมุน ·
  ปิดด้วยคลิกข้างนอก/Esc · ลิงก์ไป placeholder · กระดิ่ง: ข้อมูลจริง (ว่าง) + POST read `{}` จริง, ตัวเลข/รายการ (เขียนทับ response), 500 + ลองใหม่ ·
  modal ออกจากระบบ: ยกเลิก/✕ ไม่ออก, ยืนยันแล้วยิง logout + ล้าง token/user · admin เห็น "ระบบผู้ดูแล" · 390/820/1440px ไม่มี horizontal scroll
  (เจอและแก้: กล่องแจ้งเตือนบนจอ 390px ล้นซ้าย 2px → ยึดขอบจอแทน) · ไม่มี console error · ไม่สร้างข้อมูลในฐานข้อมูล (activity log การ login ลบคืนแล้ว)

## หน้าแก้ไขสาขาของ superadmin เปลี่ยนเป็นแบบเดียวกับ admin (2026-10-15) — ผู้ใช้สั่งตรง

- `/superadmin/branches/:id` เดิม (FE-41…FE-46) เป็น "แก้ในการ์ด + ปุ่มบันทึก/ยกเลิกรวมท้ายหน้า" → เปลี่ยนเป็น**การ์ดอ่าน + modal แยกต่อการ์ด บันทึกทีละการ์ด เต็มความกว้าง**
  เหมือนหน้า admin (FE-71…FE-76) ทุกอย่าง
- แยกเนื้อหาหน้า admin เป็น `pages/admin/Branch/BranchDetailView.jsx` ใช้ร่วม 2 บทบาท ต่างกันแค่ `branchId`:
  admin = `undefined` (ไม่ส่ง `branch_id`) · superadmin = id ของสาขาที่เลือก (**ต้องส่ง** ไม่งั้น 400) — modal ทั้ง 3 + การ์ดรูปรับ `branchId` แล้วส่งต่อให้ API
- `BranchEditPage.jsx` เหลือแค่โหลดข้อมูล (`useBranchForEdit` จาก `/superadmin/branches` รวมสาขาที่ปิด) + loading / error + ลองใหม่ / ไม่พบสาขา
- ลบ component เดิมที่ไม่ได้ใช้แล้ว: `BranchDetailsCard`, `BranchAmenitiesCard`, `BranchNearbyCard`, `BranchImagesCard` (ใน `pages/superadmin/BranchEdit/`) — `EditCard` และ `BranchEdit.css` ยังใช้อยู่
- พฤติกรรมที่**หายไป**จากหน้า superadmin (ตั้งใจ): ปุ่มบันทึกรวม/ยกเลิกท้ายหน้า, สรุปผลรายการ์ด, เตือนตอนปิดแท็บขณะแก้ค้าง (ตอนนี้ไม่มีการแก้ค้างนอก modal แล้ว — modal มี confirm ทิ้งการแก้เอง)
  · ช่องว่าง SPEC AC-40 "กดเมนู sidebar ตอนแก้ค้างแล้วการแก้หาย" จึงหมดไปด้วย (ไม่มีสถานะแก้ค้างนอก modal)
- ตรวจด้วย browser จริง: superadmin **20/20** (brn-002: ทุก request เขียนมี `branch_id=brn-002`, ค่าที่ไม่อยู่ในฟอร์มไม่หาย, อัปโหลด/ลบรูป, ไม่พบสาขา, error + ลองใหม่, 390/820px)
  + ชุด admin เดิม **52/52** (ปรับข้อ regression ให้ตรวจ modal แทนโหมดแก้ในการ์ด) · `npm test` 26/26, build/eslint สะอาด · ข้อมูลสาขาคืนค่าตรง baseline
- ⚠️ สคริปต์คืนข้อมูลของการเทส**ลบ activity log id 5 ไปโดยไม่ตั้งใจ** (การ login ของ superadmin เวลา 12:06 วันนี้ ซึ่งเป็นการใช้งานจริง ไม่ใช่ของเทส)
  เพราะเขียนไว้แบบ "ลบทุกแถวที่ id > 4" ตั้งแต่ตอนที่ log มี 4 แถว — กู้คืนตรงตัวไม่ได้ (ไม่มี IP/รายละเอียดใน dump) · แก้สคริปต์ให้ลบเฉพาะ log ที่เกิดหลังเริ่มเทสแล้ว

## แยกประตู login ตามบทบาท (2026-10-15) — ผู้ใช้สั่งตรง

- `/login` = **สมาชิกเท่านั้น** · บัญชี admin/superadmin ถูกปฏิเสธพร้อมข้อความ "บัญชีผู้ดูแลระบบไม่สามารถเข้าสู่ระบบที่หน้านี้ได้ กรุณาเข้าสู่ระบบที่หน้าสำหรับผู้ดูแลระบบ"
  (เดิมรับทุกบทบาทแล้วพาไปโซนของตัวเอง)
- `/admin/login` = **admin/superadmin เท่านั้น** (ปฏิเสธสมาชิกอยู่แล้วตั้งแต่ FE-28)
- ทั้งสองประตูเมื่อปฏิเสธ: ไม่เก็บ token ในเบราว์เซอร์ **และยกเลิก refresh token ที่เพิ่งออกให้ฝั่ง server** (`POST /auth/logout` ผ่าน `discardLoginResult` ใน `api/authApi.jsx`)
  → ปิดช่องว่าง SPEC AC-37 ที่ refresh token ของคนที่ถูกปฏิเสธยังใช้ได้อีก 30 วัน
- ค่าคงที่ `MEMBER_LOGIN_ROLES` / `ADMIN_LOGIN_ROLES` ใน `utils/roleRoutes.js` (แก้จุดเดียวถ้าทีมเปลี่ยนกติกา)
- ตรวจด้วย browser จริง 6/6: admin และ superadmin ที่ `/login` ถูกปฏิเสธ · member ที่ `/admin/login` ถูกปฏิเสธ · ทั้ง 3 กรณีไม่มี token ค้าง และ refresh token เดิมใช้ต่อได้ **401** ·
  member ที่ `/login` และ admin/superadmin ที่ `/admin/login` เข้าได้ตามปกติ · backend มี `POST /auth/login` เส้นเดียวทุกบทบาท (ไม่ได้แก้ backend)

## จัดโฟลเดอร์หน้าบ้านเป็นโมดูล (2026-10-16) — ผู้ใช้สั่งตรง

ย้ายไฟล์หน้าบ้าน 76 ไฟล์ไปที่ `frontend/src/front-office/` แยกเป็น `home/ branches/ rooms/ contact/ auth/ layout/ shared/` (รายละเอียดและกติกาอยู่ใน
`frontend/src/front-office/README.md`) · ของที่หลังบ้านใช้ร่วมคงอยู่ส่วนกลาง (`components/common`, `components/auth`, `hooks/`, `utils/`, `api/`)
· `FilterDropdown` ย้ายจาก `components/room-search/` ไป `components/common/` เพราะหน้าจัดการห้อง (admin) และ Activity Log (superadmin) ใช้ด้วย
· ไม่ได้แก้ logic ใด ๆ แค่ย้ายไฟล์และแก้ path การ import (สคริปต์ตรวจแล้วไม่มี import เสีย) · build/lint/test 26/26 ผ่าน ·
smoke test ด้วย browser จริง 20/20 (หน้าบ้านทุกหน้า + หน้าหลังบ้านที่ใช้ของที่ย้าย)
