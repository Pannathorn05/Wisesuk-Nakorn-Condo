# Phase FE-11 — แดชบอร์ดของผู้ดูแลระบบ (Admin รายสาขา)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 46 (รูปภาพที่ 60)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 60 | 46 | หน้าแสดงภาพรวมของแอดมิน — แอดมินแต่ละคนเห็นข้อมูล**เฉพาะสาขาที่ตนเองรับผิดชอบ** · sidebar ซ้าย (ชื่อ + "ผู้ดูแล" + ชื่อสาขา, เมนู 5 รายการ, Logout) · เนื้อหาขวา (การ์ดตัวเลข 3 ใบ + ตาราง "รายการจองล่าสุด") |
| 59 | 46 | (ทำไปแล้วใน FE-26…FE-29) หน้า login ของแอดมิน ใช้ `/admin/login` เดียวกับ superadmin — ดู [06-admin-login.md](06-admin-login.md) |

> ✅ **implement แล้ว 2026-10-14** — ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` ให้อนุญาต
> **เฉพาะแดชบอร์ดของ admin (ภาพ 60)** แล้ว (เมนูอีก 4 รายการของ admin ยังเป็น placeholder) · Gap ทุกข้อใช้ค่าที่แนะนำ
> ผลการตรวจดูที่ [README.md](README.md) หัวข้อ "สถานะการ implement แดชบอร์ดผู้ดูแลระบบ"

**Frontend only** — ใช้ endpoint ที่ backend มีอยู่แล้วเท่านั้น ไม่สร้าง/ไม่แก้อะไรใน `backend/`

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**

---

## Section map จาก prototype (ภาพ 60)

**Sidebar (ซ้าย เต็มความสูง — โครงเดียวกับ `AdminShell` ของ superadmin)**
1. บนสุด: ชื่อตัวหนา "สมหญิง งานดี" · บรรทัดรอง **"ผู้ดูแล"** · บรรทัดที่ 3 **ชื่อสาขา** "วิเศษสุขนครคอนโด ประชาอุทิศ 45" (มีเส้นคั่นใต้)
2. เมนู 5 รายการพร้อมไอคอน — **แดชบอร์ด** (active: pill น้ำตาลเข้ม ตัวขาว), จัดการการจอง, จัดการห้องพัก, รายละเอียดสาขา, สมาชิก
3. ล่างสุด: ปุ่ม **Logout**

**เนื้อหาหลัก (ขวา)**
1. h1 "แดชบอร์ด" + "สรุปข้อมูลประจำวันที่ 22 มิถุนายน 2569"
2. **การ์ดตัวเลข 3 ใบเรียงแนวนอน** (ไม่มีแถบชื่อสาขาครอบเหมือนภาพ 52 — เพราะเห็นสาขาเดียว)
   | การ์ด | ไอคอน | ตัวเลขใหญ่ | ตัวหาร |
   |---|---|---|---|
   | ห้องว่างรายวันวันนี้ | ประตู | 2 | / 2 ห้อง |
   | ห้องว่างรายเดือนวันนี้ | ประตู | 12 | / 118 ห้อง |
   | รอตรวจสอบการจอง | คลิปบอร์ด+นาฬิกา | 3 | / 12 รายการ |
3. **กล่อง "รายการจองล่าสุด"** + ลิงก์ "ดูทั้งหมด" มุมขวาบน · ตาราง 7 คอลัมน์:
   `รหัส` (PT-001) · `สมาชิก` (สมศรี มาดี) · `ประเภท` (รายวัน/รายเดือน) · `ห้อง` (201) · `วันที่จอง` (22-03-2026) · `ราคา` (฿500) · `สถานะ` (badge: รอตรวจสอบ เหลือง / อนุมัติ เขียว / ปฏิเสธ แดง)

---

## API จริงที่มีอยู่แล้ว — ตรวจด้วย curl กับ backend ที่รันอยู่ (บัญชี `adminpracha@wisetsuk.com`) แล้ว

| ส่วนในหน้า | Endpoint | หมายเหตุจากของจริง |
|---|---|---|
| sidebar ชื่อ + สาขา | ไม่ต้องยิง — `authStorage.getCurrentUser()` | `user` ที่ได้ตอน login มี `first_name`, `last_name`, `role: "admin"`, `branch_id: "brn-001"`, **`branch_name` มาให้แล้ว** |
| การ์ด 3 ใบ | `GET /api/v1/admin/dashboard` | admin ได้ `branches` **รายการเดียว** (สาขาตัวเอง) — ใช้ `branches[0]` · field ตาม `BranchStats`: `daily_rooms_free/total`, `monthly_rooms_free/total`, `pending_review` (= ใบ `awaiting_review`) / `bookings_total` (ทุกสถานะ) |
| ตารางรายการจองล่าสุด | `GET /api/v1/admin/bookings?page_size=N` | **ไม่ส่ง `branch_id`** → backend ใช้สาขาตัวเองให้เอง · เรียงใหม่สุดก่อนอยู่แล้ว · คืน `{ data: Booking[], meta: PageMeta }` · ส่ง `branch_id` สาขาอื่น → **403** `"คุณไม่มีสิทธิ์เข้าถึงส่วนนี้"` (ยืนยันแล้ว) |
| Logout | `POST /api/v1/auth/logout` + `clearTokens()` | reuse logic เดิมใน `AdminShell` |

Mapping คอลัมน์ตาราง → field ใน `Booking` (ไม่ต้องยิงถามสมาชิก/ห้องซ้ำ เพราะ join มาให้แล้ว):

| คอลัมน์ | field | format |
|---|---|---|
| รหัส | `code` | ตรง ๆ (ห้ามโชว์ `id` แบบ `bkg-xxx`) |
| สมาชิก | `member_name` | ชื่อเจ้าของบัญชี (spec ระบุว่าอาจต่างจากชื่อผู้เข้าพัก `guest_*` — ใช้ `member_name` ตามหัวคอลัมน์ "สมาชิก") |
| ประเภท | `stay_type` | `daily` → รายวัน · `monthly` → รายเดือน |
| ห้อง | `room_number` | ตรง ๆ |
| วันที่จอง | `created_at` | `DD-MM-YYYY` ตามภาพ (เวลาไทย) |
| ราคา | `total_amount` | `฿` + `formatPrice()` เดิม |
| สถานะ | `status` | ดู Gap ด้านล่าง |

ข้อมูลจริงตอนนี้ (2026-10-14): สาขา brn-001 ได้ `1/1`, `3/3`, `0/0` และ `GET /admin/bookings` คืน `data: []` →
**สถานะ empty จะเจอจริงก่อน** ถ้าจะเทส success ต้องสร้างใบจองทดสอบผ่าน flow ของ member (`POST /api/v1/bookings` และ `POST /bookings/{id}/payment` เพื่อให้ได้ `awaiting_review`) แล้ว**ลบ/ยกเลิกคืนหลังเทส**

---

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement (มีค่าที่แนะนำ)

1. **badge "ปฏิเสธ" ไม่มีใน backend** — `BookingStatus` มีแค่ 4 ค่า `pending_payment / awaiting_review / approved / cancelled`
   spec เขียนชัดว่า *"ไม่มี rejected เพราะการปฏิเสธเด้งใบกลับเป็น pending_payment"* และในรายการ**ไม่แนบ `latest_payment`** ของใบ `pending_payment`
   → **แยกใบที่ถูกปฏิเสธออกจากใบที่ยังไม่จ่ายไม่ได้จากหน้านี้**
   **แนะนำ**: แสดงตามสถานะจริง 4 ค่า — `awaiting_review` "รอตรวจสอบ" (เหลือง ตามภาพ) · `approved` "อนุมัติ" (เขียว ตามภาพ) · `pending_payment` "รอชำระเงิน" (โทนเทา/ส้มอ่อน) · `cancelled` "ยกเลิก" (แดง ใช้สไตล์ badge "ปฏิเสธ" ในภาพ) + fallback เป็นค่าดิบ · **ห้ามเดาว่าใบ pending_payment คือ "ปฏิเสธ"** · ถ้าทีมอยากได้ badge ปฏิเสธจริงต้องขอ backend แนบ `latest_payment` ในรายการ
2. **"รายการจองล่าสุด" กี่แถว?** ภาพมี 3 แถวในกล่องที่สูงพอใส่ได้ ~6 แถว · **แนะนำ** `page_size=5` (ค่าคงที่จุดเดียว) ไม่มี pagination ในกล่องนี้
3. **"วันที่จอง" = `created_at`** (วันที่สร้างใบจอง) — ไม่ใช่ `check_in_date`/`move_in_date` ซึ่งเป็นวันเข้าพัก · ถ้าทีมตั้งใจหมายถึงวันเข้าพัก แก้ที่ formatter จุดเดียว
4. **ป้าย role ใน sidebar = "ผู้ดูแล"** แต่ `getRoleLabel("admin")` เดิมคืน `"Admin"` (ใช้ประกอบข้อความกิจกรรมในแดชบอร์ด superadmin อยู่) → **ห้ามแก้ `ROLE_LABELS` เดิม** ให้ทำ label ของ sidebar แยก (เช่น map เฉพาะใน `AdminShell`) ไม่ให้ข้อความ activity ของ superadmin เปลี่ยนตาม · ไม่ไปแตะป้าย "Superadmin" ที่ทำไว้แล้ว
5. **`recent_activities` ที่มากับ dashboard ไม่ได้ใช้ในหน้านี้** — ภาพ 60 โชว์ตารางการจองแทนกล่องกิจกรรม จึงต้องยิง `GET /admin/bookings` เพิ่ม 1 เส้น (รวมทั้งหน้า 2 request) — ไม่ต้องยิง `/admin/activity-logs`
6. **เมนู 4 รายการที่เหลือ** (จัดการการจอง / จัดการห้องพัก / รายละเอียดสาขา / สมาชิก) prototype อยู่หน้า 46–49 ภาพ 61+ ยังไม่แตก task → ทำเป็น**เมนูที่กดได้ไปหน้า placeholder** (`ComingSoonPage`) · **แนะนำ route**: `/admin/bookings`, `/admin/rooms`, `/admin/branch`, `/admin/members` · ลิงก์ "ดูทั้งหมด" ชี้ `/admin/bookings` เดียวกับเมนูจัดการการจอง
7. **ตัวเลข/ชื่อในภาพเป็นตัวอย่าง** (2/2, 12/118, 3/12, "สมหญิง งานดี", PT-001…) — ต้องมาจาก API/`authStorage` จริงทั้งหมด เลข 0 ต้องแสดง "0"
8. **วันที่หัวหน้า** ใช้ `todayThai()` ฝั่ง client แบบเดียวกับ FE-31 — ห้าม hardcode

---

**FE-52 · `AdminShell` รองรับเมนูตาม role + route `/admin` ใช้ layout sidebar**
- ทำ: แยก `MENU` ใน `components/layout/AdminShell.jsx` เป็น 2 ชุดตาม `user.role` (superadmin = 4 เมนูเดิม **ไม่เปลี่ยน**, admin = 5 เมนูตามภาพ 60) · ส่วนหัว sidebar ของ admin แสดง ชื่อ / "ผู้ดูแล" / `branch_name` (บรรทัดสาขาไม่แสดงถ้าไม่มีค่า — superadmin ไม่มี) · ย้าย route `/admin` จาก `AdminAuthLayout` + `ComingSoonPage` มาอยู่ใต้ `AdminShell` โดยยังครอบ `RequireRole roles={["admin"]}` เดิม · เพิ่ม route placeholder 4 เส้นตาม Gap 6 · ไอคอนใหม่ที่ขาด (ปฏิทิน/เตียง มีแล้ว: `IconCalendar`, `IconBed`, `IconPin`, `IconUsers`) ใช้ของเดิมก่อน ไม่วาดซ้ำ
- ขึ้นกับ: FE-30 (AdminShell), FE-28 (RequireRole/authStorage)
- DoD: login `adminpracha@wisetsuk.com` → ไป `/admin` เห็น sidebar ชื่อ-สาขาจริงของบัญชี (ไม่ใช่ "สมหญิง งานดี") · เมนู 5 รายการกดได้จริงทุกปุ่ม active state ถูกตามหน้า · login superadmin แล้ว sidebar/เมนูเหมือนเดิมทุกอย่าง (regression) · admin เข้า `/superadmin` ยังถูกเด้งกลับ `/admin` · ยังไม่ login เข้า `/admin` ถูกเด้งไป `/admin/login` · Logout ล้าง token+user แล้วเข้า `/admin` ซ้ำไม่ได้

**FE-53 · การ์ดตัวเลข 3 ใบของสาขาตัวเอง — `GET /api/v1/admin/dashboard`**
- ทำ: หน้า `pages/admin/Dashboard/AdminDashboardPage.jsx` ใช้ `useAdminDashboard()` เดิม (**ไม่เขียน hook/api ใหม่**) → หัวข้อ + วันที่ไทย → การ์ด 3 ใบจาก `branches[0]` · ดึง `StatTile` ออกจาก `SuperAdminDashboardPage.jsx` ไปเป็น component ใช้ร่วม (เช่น `components/admin/StatTile.jsx` + CSS) แล้วให้ทั้งสองหน้า import ตัวเดียวกัน · หน้า admin ไม่มีกรอบ/หัวการ์ดชื่อสาขาตามภาพ 60
- ขึ้นกับ: FE-52
- DoD: E2E ครบ — **loading** = skeleton 3 ใบ · **error** = ข้อความ + ปุ่มลองใหม่ (กดแล้วโหลดกลับมาได้จริง) · **empty** = `branches` ว่าง (เช่น admin ที่ไม่ได้ผูกสาขา) เห็นข้อความชัดเจนไม่ใช่หน้าเปล่า · **success** = ตัวเลขทั้ง 6 ค่าตรงกับ curl จริง (ตอนนี้ `1/1`, `3/3`, `0/0` — เลข 0 แสดง "0") · 401 (token หมดอายุ) แสดงข้อความจาก backend ไม่ใช่หน้าขาว · แดชบอร์ด superadmin หลังแยก `StatTile` ยังแสดงเหมือนเดิม (regression)

**FE-54 · ตาราง "รายการจองล่าสุด" — `GET /api/v1/admin/bookings`**
- ทำ: เพิ่ม `listAdminBookings(params, signal)` ใน `api/adminApi.jsx` + hook `useLatestBookings` (ผ่าน `useAsync` เดิม, ค่าคงที่ `LATEST_BOOKINGS_LIMIT = 5`, **ไม่ส่ง `branch_id`**) · `utils/bookingStatus.js` แปล `status` 4 ค่า + `stay_type` 2 ค่าเป็นไทยพร้อม fallback ค่าดิบ · format วันที่ `DD-MM-YYYY` และราคา `฿` ตาม mapping ด้านบน · กล่องมีหัว "รายการจองล่าสุด" + ลิงก์ "ดูทั้งหมด" · **state ของกล่องนี้แยกจากการ์ด** (bookings พังการ์ดยังโชว์ได้ และกลับกัน — ปุ่มลองใหม่ยิงเฉพาะเส้นที่พัง)
- ขึ้นกับ: FE-52
- DoD: E2E ครบ — **loading** = skeleton แถวในกล่อง · **error** = ข้อความในกล่อง + ปุ่มลองใหม่ (การ์ดด้านบนไม่หายตาม) · **empty** = `data: []` (สภาพจริงตอนนี้) เห็น "ยังไม่มีรายการจอง" ในกล่อง หัวตารางไม่ลอยค้าง · **success** = สร้างใบจองทดสอบอย่างน้อย 1 ใบ/สถานะที่ทำได้ แล้วจำนวนแถว ≤ 5 ทุกช่องตรงกับ response จริง (code, member_name, ประเภทไทย, room_number, วันที่ DD-MM-YYYY, ราคา) · badge ทุกค่าใน enum แปลไทยได้ (ไล่ตามสเปก ไม่ใช่แค่ค่าที่บังเอิญมีในข้อมูล) และไม่มีคำว่า "ปฏิเสธ" ติดกับใบ `pending_payment` · ตรวจ request จริงว่า**ไม่มี `branch_id` ใน query** · ใบจองของสาขาอื่นไม่โผล่ (login admin บางแคเทียบ) · **คืนข้อมูลทดสอบหลังเทส** (ยกเลิก/ลบใบจองที่สร้าง)

**FE-55 · ลิงก์ "ดูทั้งหมด" + หน้า placeholder ของเมนูที่เหลือ**
- ทำ: "ดูทั้งหมด" → `/admin/bookings` · 4 route ตาม Gap 6 ใช้ `ComingSoonPage` ภายใน `AdminShell` (sidebar ยังอยู่ ไม่หลุดออกจาก layout) · อัปเดต `utils/roleRoutes.js` คอมเมนต์ให้ตรงสถานะจริง (admin มีแดชบอร์ดแล้ว)
- ขึ้นกับ: FE-52, FE-54
- DoD: กด "ดูทั้งหมด" และทุกเมนูไปหน้าปลายทางได้ ไม่มีปุ่มตาย ไม่มี 404 · active state ของ "จัดการการจอง" ติดเมื่ออยู่ `/admin/bookings` · refresh ที่หน้า placeholder แล้ว guard ยังทำงาน

**FE-56 · Responsive + Visual QA + อัปเดตเอกสารขอบเขต**
- ทำ: ไล่เทียบภาพ 60 ทีละจุด (ระยะการ์ด, สี badge, หัวตารางพื้นครีม, เส้นคั่นแถว) · จอแคบ: sidebar ใช้พฤติกรรมเดียวกับ FE-34 (แถบบนเลื่อนแนวนอน) · การ์ด 3 ใบเรียงแนวตั้ง · ตารางเลื่อนแนวนอนในกรอบตัวเอง · แก้ `docs/c.md` ข้อ 5, `.claude/CLAUDE.md` และตารางใน [README.md](README.md) ให้ระบุว่าแดชบอร์ด admin ทำแล้ว ส่วนหน้าจัดการของ admin ยังห้ามทำ
- ขึ้นกับ: FE-52…FE-55
- DoD: ตรวจจริงที่ 390/820/1440px (device metrics override) ไม่มี horizontal scroll ของทั้งหน้า · `npm run build` ไม่มี warning · `npm test` เดิมยังผ่าน · `eslint` สะอาด · ไม่มี console/page error · `git diff` ไม่มีไฟล์ใน `backend/` ถูกแก้ · ไม่มี token/รหัสผ่านบัญชีทดสอบหลุดเข้า git
