# Frontend: แดชบอร์ดของ superadmin และ admin (FE-30 – FE-34, FE-52 – FE-56)

ย้ายจาก `docs/Task-FE/07-superadmin-dashboard.md` และ `11-admin-dashboard.md` เมื่อ 2026-10-16 · ไม่ได้แก้ข้อความ (ลดระดับหัวข้อลงหนึ่งชั้น ลิงก์ไฟล์เดิมชี้ไป `docs/Task-FE/`)
ทุก task เสร็จแล้ว ผลการตรวจอยู่ใน [CHANGELOG](../CHANGELOG.md) · การตัดสินใจอยู่ใน [changes](../changes/README.md)

---

# ส่วนที่ 1 — แดชบอร์ดหัวหน้าผู้ดูแลระบบ (FE-30 – FE-34)

## Phase FE-7 — แดชบอร์ดของหัวหน้าผู้ดูแลระบบ (Super Admin)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 39 (รูปภาพที่ 52)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 52 | 39 | หน้าแดชบอร์ดของหัวหน้าผู้ดูแลระบบ — sidebar ซ้าย (ชื่อผู้ใช้ + เมนู 4 รายการ + Logout) และเนื้อหาขวา (การ์ดสรุปรายสาขา 3 สาขา + กล่องกิจกรรมล่าสุด) |
| 51 | 39 | (ทำไปแล้วใน FE-26…FE-29) หน้า login ที่เป็นทางเข้าของหน้านี้ — ดู [06-admin-login.md](../../../../../docs/Task-FE/06-admin-login.md) |

> ⚠️ **ต้องขยายขอบเขตก่อน implement**
> รอบที่แล้วขยายขอบเขตให้ทำได้**เฉพาะหน้า login + guard** เท่านั้น (`docs/c.md` ข้อ 5 และ
> `.claude/CLAUDE.md` ยังเขียนว่า "หน้าแดชบอร์ด/หน้าจัดการหลัง login ยังห้ามทำ ให้เป็น placeholder ไปก่อน")
> เอกสารนี้เป็นการแตกงานล่วงหน้า — ถ้าจะลงมือจริงต้องแก้ 2 ไฟล์นั้นให้อนุญาตหน้าแดชบอร์ดก่อน

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**

---

### Section map จาก prototype (ภาพ 52)

**Sidebar (คงที่ ซ้ายมือ เต็มความสูง)**
1. บนสุด: ชื่อผู้ใช้ตัวหนา "สมชาย วิเศษสุข" + บรรทัดรอง "Superadmin" (มีเส้นคั่นใต้)
2. เมนู 4 รายการ พร้อมไอคอนหน้าข้อความ — **แดชบอร์ด** (active: pill สีน้ำตาลเข้ม ตัวอักษรขาว), จัดการผู้ดูแลระบบ, จัดการสาขา, activity log
3. ล่างสุด (ดันชิดล่าง มีเส้นคั่นเหนือ): ปุ่ม **Logout** พร้อมไอคอนลูกศรออกจากกล่อง

**เนื้อหาหลัก (ขวา)**
1. h1 "แดชบอร์ด" + บรรทัดรอง "สรุปข้อมูลประจำวันที่ 22 มิถุนายน 2569" (วันที่ไทย พ.ศ.)
2. **การ์ดต่อสาขา — 1 ใบต่อ 1 สาขา (ในภาพมี 3 ใบ ตรงกับจำนวนสาขา active)** แต่ละใบ:
   - แถบหัวการ์ด: ชื่อสาขา (เช่น "วิเศษสุขนครคอนโด ประชาอุทิศ 45")
   - ข้างใน 3 ช่องเรียงแนวนอน แต่ละช่อง: ชื่อรายการ (ซ้ายบน) + ไอคอน (ขวาบน) + ตัวเลขใหญ่ (ซ้ายล่าง) + ตัวหาร (ขวาล่าง)
     | ช่อง | ตัวเลขใหญ่ | ตัวหาร |
     |---|---|---|
     | ห้องว่างรายวันวันนี้ | 2 | / 2 ห้อง |
     | ห้องว่างรายเดือนวันนี้ | 12 | / 118 ห้อง |
     | รอตรวจสอบการจอง | 3 | / 12 รายการ |
3. **กล่อง "กิจกรรมล่าสุด"** (เต็มความกว้าง ใต้การ์ดสาขา): หัวกล่อง + รายการแบบ bullet
   แต่ละบรรทัด: ข้อความกิจกรรม ("Admin ประชาอุทิศ 45 อนุมัติการจอง รายวัน") + เวลาใต้ข้อความ ("2026-03-12 13:34")

**หมายเหตุ layout**: หน้านี้ใช้โครงคนละแบบกับทั้ง `GuestLayout` และ `AdminAuthLayout` ที่ทำไว้แล้ว
(มี sidebar, ไม่มี header แถบบน, ไม่มี footer) → ต้องทำ layout ที่ 3

---

### API จริงที่มีอยู่แล้ว (`docs/openapi.yaml`) — พอสำหรับทั้งหน้านี้ ไม่ต้องเดา endpoint ใหม่

- **`GET /api/v1/admin/dashboard` ตัวเดียวจบทั้งหน้า** คืน
  `{ branches: BranchSummary[], recent_activities: ActivityLog[] }`
  และ description ใน spec เขียนไว้ตรง ๆ ว่า *"Admin ได้ BranchSummary ของสาขาตัวเองรายการเดียว ส่วน Super Admin ได้ครบทุกสาขา"*
  → **ตรงกับภาพ 52 ที่หัวหน้าผู้ดูแลเห็นครบ 3 สาขาพอดี ไม่ต้องยิงรายสาขาเอง ไม่ต้องรวมข้อมูลเองฝั่ง client**
- `BranchSummary` map ตรงกับการ์ด 1:1 (spec ใส่ description กำกับเองว่า field ไหนเป็นตัวเศษ/ตัวส่วนของการ์ดใบไหน):
  `branch_name` · `daily_rooms_free` / `daily_rooms_total` · `monthly_rooms_free` / `monthly_rooms_total` · `pending_review` / `bookings_total`
- `recent_activities` = **กิจกรรมล่าสุด 10 รายการ** ในสาขาที่มีสิทธิ์เห็น เรียงใหม่→เก่า (มาพร้อม dashboard เลย ไม่ต้องยิง `/admin/activity-logs` ซ้ำในหน้านี้)
- `ActivityLog` มี `actor_name`, `actor_role`, `branch_name` (**join มาให้แล้ว ไม่ต้องยิงถามสาขาซ้ำ**), `action` (enum), `created_at`, `entity_type`, `entity_id`
- ชื่อ + role ที่ sidebar: มีอยู่แล้วใน `authStorage.getCurrentUser()` ตั้งแต่ตอน login (FE-28 เก็บ `user` ไว้แล้ว) — **ไม่ต้องยิง `GET /api/v1/me` ซ้ำตอนเปิดหน้า** (มี endpoint นี้อยู่ ถ้าอยากรีเฟรชข้อมูลโปรไฟล์ทีหลังค่อยใช้)
- Logout: `POST /api/v1/auth/logout` + `clearTokens()` — reuse logic เดียวกับปุ่มใน `Header` (FE-24) ห้ามเขียนใหม่

---

### Gap ที่เจอ — ต้องตัดสินใจก่อน implement ไม่ใช่เดาเอง

- **`action` เป็น enum อังกฤษ (`booking.approve`, `room.update`, `auth.login`, …) แต่ prototype โชว์เป็นไทย** ("อนุมัติการจอง") → ต้องทำตารางแปล enum → ข้อความไทยให้**ครบทุกค่าใน enum** (มี ~5 กลุ่ม: auth / user / booking / room / branch / admin) พร้อม fallback เป็นค่า enum ดิบถ้าเจอค่าใหม่ที่ backend เพิ่มมาทีหลัง **ห้ามโชว์ enum เปล่า ๆ ให้ผู้ใช้เห็น และห้ามแปลมั่วจนความหมายเพี้ยน**
- **ข้อความกิจกรรมในภาพลงท้ายด้วย "รายวัน"** ("Admin ประชาอุทิศ 45 อนุมัติการจอง **รายวัน**") แต่ `ActivityLog` **ไม่มี field ประเภทการเข้าพัก (stay_type) เลย** (เช็คทุก field แล้ว มีแค่ entity_type/entity_id ที่ชี้ไปที่ `bkg-xxx`) → **ห้ามเดาหรือยิง API เพิ่มเพื่อไปหา stay_type ของ booking ทีละใบ** ให้ประกอบข้อความจากเท่าที่มีจริง: `{actor_name} {branch_name} {action ที่แปลแล้ว}` แล้วปล่อยส่วน "รายวัน" ไป (บันทึกเป็น gap ไว้ว่าถ้าอยากได้ต้องขอ backend เพิ่ม field)
- **"สรุปข้อมูลประจำวันที่ 22 มิถุนายน 2569" ไม่มี field จาก API** — เป็นวันที่ที่ผู้ใช้เปิดดูหน้านี้ ใช้วันที่ปัจจุบันฝั่ง client แล้ว format เป็นไทย พ.ศ. (`toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" })`) **ห้ามไป hardcode วันที่ในภาพ**
- **เมนู sidebar อีก 3 รายการ (จัดการผู้ดูแลระบบ / จัดการสาขา / activity log) ยังไม่มีหน้า** — backend มี endpoint รองรับครบแล้ว (`/superadmin/staff`, `/superadmin/branches`, `/admin/activity-logs`) แต่ prototype ของหน้าพวกนี้อยู่หน้าอื่นและยังไม่ได้แตก task → รอบนี้ทำเป็น **เมนูที่กดได้ไปหน้า placeholder** (ไม่ใช่ปุ่มตาย ๆ กดไม่ได้) แล้วค่อยแตก task ทีละหน้า
- **หน้านี้เป็นของ superadmin — แล้ว admin ล่ะ?** `GET /admin/dashboard` ใช้ endpoint เดียวกันและ admin จะได้ `branches` แค่สาขาตัวเอง → โครงหน้าเดียวกัน**ใช้ซ้ำกับ admin ได้เลย** แต่ prototype ของ admin dashboard อยู่คนละหน้า (ยังไม่ได้เปิดดู) เมนู sidebar ของ admin ก็น่าจะไม่เหมือนกัน → **task ชุดนี้ทำเฉพาะ `/superadmin` ก่อน** ถ้าจะใช้ซ้ำกับ `/admin` ต้องเปิดดู prototype หน้านั้นแล้วแตก task เพิ่ม
- **ตัวเลขในภาพ (2/2, 12/118, 3/12) เป็นตัวเลขตัวอย่างในภาพเท่านั้น** ห้ามยึดเป็นค่าที่ต้องได้ — ต้องมาจาก API จริง และต้องเทสกับข้อมูลจริงที่ backend มีตอนนี้ (ซึ่งอาจเป็น 0 ทั้งหมด) ให้แน่ใจว่าเลข 0 แสดงเป็น "0" ไม่ใช่ช่องว่าง

---

**FE-30 · Layout โซนผู้ดูแลแบบมี sidebar (`AdminShell`) + route**
- ทำ: สร้าง layout ที่ 3 ของโปรเจกต์ — sidebar ซ้ายเต็มความสูง (ชื่อผู้ใช้ + role จาก `authStorage.getCurrentUser()`, เมนู, Logout ชิดล่าง) + พื้นที่เนื้อหาขวาแบบ `<Outlet/>` · ย้าย route `/superadmin` มาใช้ layout นี้แทน `AdminAuthLayout` (ที่ตอนนี้ใช้ครอบ placeholder ชั่วคราวอยู่) · ยังคงครอบด้วย `RequireRole roles={["superadmin"]}` เดิม
- ขึ้นกับ: FE-26…FE-28 (layout/guard/authStorage ที่มี role แล้ว)
- DoD: เข้า `/superadmin` เห็น sidebar ตามภาพ 52 (ชื่อ-role จริงของบัญชีที่ login ไม่ใช่ชื่อในภาพ) · เมนู "แดชบอร์ด" เป็น active state · หน้า Guest และ `/admin/login` ยังใช้ layout เดิมไม่เปลี่ยน · ยังไม่ login เข้า `/superadmin` ยังถูกเด้งไป `/admin/login` เหมือนเดิม

**FE-31 · การ์ดสรุปรายสาขา — เชื่อม `GET /api/v1/admin/dashboard`**
- ทำ: hook `useAdminDashboard` (ผ่าน `api/adminApi.jsx` ใหม่ + `useAsync` เดิม ตาม pattern `useBranches`) → หัวข้อ "แดชบอร์ด" + วันที่ไทยฝั่ง client → render การ์ด 1 ใบต่อ 1 รายการใน `branches` แต่ละใบมี 3 ช่องตาม section map (map field ตาม description ใน spec ตรง ๆ ห้ามสลับตัวเศษ/ตัวส่วน)
- ขึ้นกับ: FE-30
- DoD: E2E ครบ — loading = skeleton การ์ด, error = ข้อความ + ปุ่มลองใหม่, empty = `branches` ว่าง เห็นข้อความชัดเจนไม่ใช่หน้าเปล่า, success = ตัวเลขทุกช่องตรงกับ response จริง (เทียบ curl) · หัวหน้าผู้ดูแลเห็นครบทุกสาขา · เลข 0 แสดงเป็น "0"

**FE-32 · กล่อง "กิจกรรมล่าสุด" + แปล action enum เป็นไทย**
- ทำ: render `recent_activities` จาก response เดียวกัน (ไม่ยิง API ซ้ำ) เป็นรายการ: ข้อความกิจกรรม + เวลาใต้ข้อความ · สร้าง map `ActivityAction` → ข้อความไทยให้ครบทุกค่าใน enum + fallback · ประกอบข้อความจาก field ที่มีจริงเท่านั้นตาม Gap (ไม่ใส่ "รายวัน" ที่ไม่มีข้อมูลรองรับ) · format `created_at` เป็น `YYYY-MM-DD HH:mm` ตามภาพ
- ขึ้นกับ: FE-31
- DoD: E2E ครบ — empty = ยังไม่มีกิจกรรม เห็นข้อความแทนกล่องว่าง · success = จำนวนรายการและข้อความตรงกับ response จริง · ทุกค่า `action` ที่ backend ส่งมาจริงต้องแปลเป็นไทยได้ (ไล่เช็คกับ enum ในสเปกให้ครบ ไม่ใช่เช็คแค่ค่าที่บังเอิญมีในข้อมูลตอนนี้)

**FE-33 · เมนู sidebar + Logout + หน้า placeholder ของเมนูที่เหลือ**
- ทำ: ผูกเมนู 4 รายการกับ route จริง (`/superadmin` = แดชบอร์ด, อีก 3 เมนูไปหน้า placeholder ที่ยังไม่ได้แตก task) โดย active state ตาม route ปัจจุบัน · ปุ่ม Logout ใช้ logic เดียวกับใน `Header` (`authApi.logout` best-effort → `clearTokens()` → ไป `/admin/login`)
- ขึ้นกับ: FE-30
- DoD: กดเมนูแล้วเปลี่ยนหน้าได้จริงทุกปุ่ม ไม่มีปุ่มตาย · active state ถูกต้องตามหน้าที่อยู่ · กด Logout แล้ว token ถูกล้างหมด (รวม user) กลับไปหน้า login และเข้า `/superadmin` ซ้ำไม่ได้อีก

**FE-34 · Responsive + Visual QA**
- ทำ: ไล่เทียบกับ prototype ภาพ 52 ทีละจุด · sidebar บนจอแคบต้องยุบ/ซ่อนอย่างมีเหตุผล (prototype ไม่ได้ให้ภาพ mobile ของหน้านี้ — เลือกวิธีที่ไม่ทำให้เนื้อหาล้น แล้วบันทึกเหตุผลไว้) · การ์ด 3 ช่องต่อสาขาต้องยุบเป็นแนวตั้งบน mobile โดยไม่ overflow
- ขึ้นกับ: FE-30…FE-33
- DoD: ตรวจ responsive จริงที่ 390/820/1440px (device metrics override ไม่ใช่แค่ย่อหน้าต่าง) ไม่มี horizontal scroll · `npm run build` ผ่านไม่มี warning · `npm test` เดิมยังผ่าน · ไม่มีไฟล์ backend ถูกแก้ (เช็ค git diff) · ไม่มี token/รหัสผ่านบัญชีทดสอบหลุดเข้า git

---

# ส่วนที่ 2 — แดชบอร์ดของ admin สาขา (FE-52 – FE-56)

## Phase FE-11 — แดชบอร์ดของผู้ดูแลระบบ (Admin รายสาขา)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 46 (รูปภาพที่ 60)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 60 | 46 | หน้าแสดงภาพรวมของแอดมิน — แอดมินแต่ละคนเห็นข้อมูล**เฉพาะสาขาที่ตนเองรับผิดชอบ** · sidebar ซ้าย (ชื่อ + "ผู้ดูแล" + ชื่อสาขา, เมนู 5 รายการ, Logout) · เนื้อหาขวา (การ์ดตัวเลข 3 ใบ + ตาราง "รายการจองล่าสุด") |
| 59 | 46 | (ทำไปแล้วใน FE-26…FE-29) หน้า login ของแอดมิน ใช้ `/admin/login` เดียวกับ superadmin — ดู [06-admin-login.md](../../../../../docs/Task-FE/06-admin-login.md) |

> ✅ **implement แล้ว 2026-10-14** — ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` ให้อนุญาต
> **เฉพาะแดชบอร์ดของ admin (ภาพ 60)** แล้ว (เมนูอีก 4 รายการของ admin ยังเป็น placeholder) · Gap ทุกข้อใช้ค่าที่แนะนำ
> ผลการตรวจดูที่ [README.md](../../../../../docs/Task-FE/README.md) หัวข้อ "สถานะการ implement แดชบอร์ดผู้ดูแลระบบ"

**Frontend only** — ใช้ endpoint ที่ backend มีอยู่แล้วเท่านั้น ไม่สร้าง/ไม่แก้อะไรใน `backend/`

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**

---

### Section map จาก prototype (ภาพ 60)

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

### API จริงที่มีอยู่แล้ว — ตรวจด้วย curl กับ backend ที่รันอยู่ (บัญชี `adminpracha@wisetsuk.com`) แล้ว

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

### Gap ที่เจอ — ต้องตัดสินใจก่อน implement (มีค่าที่แนะนำ)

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
- ทำ: ไล่เทียบภาพ 60 ทีละจุด (ระยะการ์ด, สี badge, หัวตารางพื้นครีม, เส้นคั่นแถว) · จอแคบ: sidebar ใช้พฤติกรรมเดียวกับ FE-34 (แถบบนเลื่อนแนวนอน) · การ์ด 3 ใบเรียงแนวตั้ง · ตารางเลื่อนแนวนอนในกรอบตัวเอง · แก้ `docs/c.md` ข้อ 5, `.claude/CLAUDE.md` และตารางใน [README.md](../../../../../docs/Task-FE/README.md) ให้ระบุว่าแดชบอร์ด admin ทำแล้ว ส่วนหน้าจัดการของ admin ยังห้ามทำ
- ขึ้นกับ: FE-52…FE-55
- DoD: ตรวจจริงที่ 390/820/1440px (device metrics override) ไม่มี horizontal scroll ของทั้งหน้า · `npm run build` ไม่มี warning · `npm test` เดิมยังผ่าน · `eslint` สะอาด · ไม่มี console/page error · `git diff` ไม่มีไฟล์ใน `backend/` ถูกแก้ · ไม่มี token/รหัสผ่านบัญชีทดสอบหลุดเข้า git
