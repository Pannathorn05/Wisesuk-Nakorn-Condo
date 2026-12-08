# Changelog: Dashboard (หน้าเว็บ)

ใหม่สุดอยู่บน · คัดจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") ตรงตัว · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/05-reporting/001-dashboard/CHANGELOG.md)

## 2026-12-08 — FE-101 กิจกรรมล่าสุดบอกว่าใครทำอะไร
- ผู้ใช้ขอ: เดิมแสดงแค่ "สมาชิก ออกจากระบบ" ไม่รู้ว่าใคร และ "แก้ไขข้อมูลส่วนตัว" ไม่รู้ว่าแก้อะไร
- `formatActivityText` ใน `utils/activityLog.jsx` ใส่ `actor_name` ต่อจากบทบาท (ระบบหลังบ้านส่งมาอยู่แล้ว)
- `SuperAdminDashboardPage` เพิ่มบรรทัดรอง `getActionChanges` (ตัวเดียวกับหน้า Activity Log) · CSS `.activity-box__changes`
- `CHANGE_FIELDS` เพิ่ม `name_prefix` แสดงเป็นภาษาไทย → หน้า Activity Log ได้ด้วย
- ตรวจ: test 103/103 (เพิ่ม 2 ข้อใน `activityLog.test.js`) · `CI=true` build ผ่าน · ยังไม่ได้ดูในเบราว์เซอร์

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-38 และ FE-30–FE-34, FE-52–FE-56 ย้ายมาจาก `docs/SPEC.md`, `docs/Task-FE/07-superadmin-dashboard.md`, `11-admin-dashboard.md`

### สถานะการ implement แดชบอร์ดผู้ดูแลระบบ (role admin) (2026-10-14)

ครบทั้ง FE-52–FE-56 ตามที่ระบุใน [11-admin-dashboard.md](../../../../docs/Task-FE/11-admin-dashboard.md) — ขยายขอบเขตใน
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

### สถานะการ implement แดชบอร์ดหัวหน้าผู้ดูแลระบบ (2026-09-22)

ครบทั้ง FE-30–FE-34 ตามที่ระบุใน [07-superadmin-dashboard.md](../../../../docs/Task-FE/07-superadmin-dashboard.md) — ขยายขอบเขตใน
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
