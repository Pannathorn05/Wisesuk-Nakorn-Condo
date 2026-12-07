# Frontend: หน้า Activity Log ของ superadmin (FE-47 – FE-51)

ย้ายจาก `docs/Task-FE/10-superadmin-activity-logs.md` เมื่อ 2026-10-16 · ไม่ได้แก้ข้อความ (ลดระดับหัวข้อลงหนึ่งชั้น ลิงก์ไฟล์เดิมชี้ไป `docs/Task-FE/`)
ทุก task เสร็จแล้ว ผลการตรวจอยู่ใน [CHANGELOG](../CHANGELOG.md) · การตัดสินใจอยู่ใน [changes](../changes/README.md)

---

## Phase FE-10 — หน้าประวัติการใช้งาน (Activity Log) ของ Super Admin

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 45 (รูปภาพที่ 58 — "หน้าประวัติการใช้งานของแอดมินแต่ละสาขา")

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 58 (ซ้าย) | 45 | หน้า Activity Log — ช่องค้นหา + dropdown "ทุกสาขา" + ตาราง 4 คอลัมน์ |
| 58 (ขวา) | 45 | หน้าเดียวกันตอนเปิด dropdown สาขา — "ทุกสาขา" (มีเครื่องหมายถูก) / ประชาอุทิศ 45 / บางแค / เจริญกรุงเพลส |

> ✅ **implement แล้ว 2026-10-01** — ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
> Gap ทุกข้อใช้ทางเลือกที่ "แนะนำ" ไว้ด้านล่าง (กรอง `actor_role=admin`) · ผลตรวจดู `README.md` หัวข้อ "สถานะการ implement หน้า Activity Log"

DoD ทุก task ที่ยิง API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
หน้านี้**อ่านอย่างเดียว** (ไม่มีฟอร์มเขียนข้อมูล) — error ที่ต้องรองรับคือ 400 / 401 / 403 / เน็ตหลุด
ข้อความ error ใช้ `error.message` จาก backend ตรง ๆ — ไม่เขียนข้อความเอง

---

### Section map จาก prototype

อยู่ใน `AdminShell` เดิม (FE-30) เมนู "Activity Log" active
1. h1 **"Activity Log"**
2. แถบเครื่องมือเหนือตาราง (อยู่ในกรอบเดียวกับตาราง):
   - ช่องค้นหาเต็มความกว้าง มีไอคอนแว่นขยายซ้าย (ภาพไม่มี placeholder)
   - dropdown สาขาชิดขวา ค่าเริ่มต้น **"ทุกสาขา"** · เปิดแล้วเป็นรายการ + เครื่องหมายถูกหน้าตัวที่เลือก (หน้าตาเดียวกับ dropdown ในหน้าค้นหาห้อง)
3. ตาราง 4 คอลัมน์:
   | คอลัมน์ | ค่าในภาพ | field จริง |
   |---|---|---|
   | รหัส / เวลา | **LOG-2914** (ตัวหนา) + `2026-03-20 14:32` บรรทัดล่าง (ตัวเล็ก สีจาง) | `id` + `created_at` |
   | Admin | **อารีย์ ใจดี** + ชื่อสาขาบรรทัดล่าง (ตัวเล็ก) | `actor_name` + `branch_name` |
   | การกระทำ | อนุมัติการจอง | `action` → แปลไทย |
   | IP Address | ⚠️ **LOG-2914** (ก็อปค่าจากคอลัมน์แรกมาผิด ดู Gap) | `ip_address` |
4. ไม่มี pagination ในภาพ (ภาพมีแค่ 1 แถว) — ดู Gap

---

### API จริงที่มีอยู่แล้ว (`docs/openapi.yaml` + curl จริงกับ backend ที่รันอยู่ 2026-10-01)

- **`GET /api/v1/admin/activity-logs`** → `{ data: ActivityLog[], meta: { page, page_size, total_items, total_pages } }` **เรียงใหม่สุดก่อน**
  - query: `branch_id`, `actor_role`, `actor_id`, `action` (ตรงตัว), `search`, `page` (default 1), `page_size` (default 20, เกิน 100 ปัดเป็น 100)
  - **superadmin ไม่ส่ง `branch_id` → ได้ทุกแถว รวมแถวที่ไม่มีสาขา** (log ของ superadmin และ member) · ส่ง → เจาะสาขาเดียว
  - `search` = ILIKE ใน **`actor_name`, ชื่อสาขา และ `entity_id`** เท่านั้น (curl ยืนยัน: `search=usr-001` เจอ 3 แถว · `search=log-001` **ไม่เจอ** — ไม่ค้น id ของ log)
  - `ActivityLog`: `id` (`log-004`), `actor_id`, `actor_role`, `actor_name`, `branch_id`/`branch_name` (**ไม่มี key** สำหรับ member/superadmin),
    `action` (enum 29 ค่า), `entity_type`, `entity_id`, `detail` (object), `ip_address`, `created_at`
  - curl จริง:
    - `page=0` → `400 "พารามิเตอร์ page ต้องเป็นจำนวนเต็มบวก"` · `branch_id=abc` → `400 "พารามิเตอร์ branch_id ต้องอยู่ในรูปแบบ brn-001"`
    - `branch_id=brn-999`, `action=nope`, `actor_role=member` → `200` รายการว่าง (ไม่ error)
    - ไม่มี token → `401 "กรุณาเข้าสู่ระบบ"` · token ของ admin ขอ `branch_id=brn-002` (สาขาอื่น) → `403 "คุณไม่มีสิทธิ์เข้าถึงส่วนนี้"`
- **`GET /api/v1/superadmin/branches`** → ใช้เติมตัวเลือก dropdown สาขา (มี `listAllBranches` + `useAllBranches` จาก FE-35/FE-40 แล้ว — เรียงคงที่แล้ว)
- มีของเดิมให้ reuse: `utils/activityLog.js` (`getActionLabel`, `getRoleLabel`, `formatActivityTime` แบบ `YYYY-MM-DD HH:mm` ตรงกับภาพ),
  `components/common/Pagination.jsx`, dropdown ของหน้าค้นหาห้อง (`components/room-search/SelectFilterDropdown`), โครงตาราง `StaffPage.css`
- ทุกเส้นอยู่หลัง guard `RequireRole roles={["superadmin"]}` (FE-28)

---

### Gap ที่เจอ — ต้องตัดสินใจก่อน implement ไม่ใช่เดาเอง

- 🔴 **[สำคัญที่สุด] ชื่อภาพว่า "ประวัติการใช้งานของ*แอดมิน*แต่ละสาขา" + หัวคอลัมน์ "Admin" แต่ API คืน log ของทุกบทบาท**
  (member สมัคร/จอง/ล็อกอิน, superadmin แก้สาขา/จัดการผู้ดูแล) — ข้อมูลจริงตอนนี้ 3 ใน 4 แถวเป็นของ superadmin
  → **แนะนำ: ส่ง `actor_role=admin` เป็นค่าตั้งต้น** ให้ตรงชื่อหน้าและหัวคอลัมน์ · ผลเสียคือการกระทำของ superadmin และ member จะไม่โผล่ในหน้านี้
  · ทางเลือก: แสดงทุกบทบาท แล้วเปลี่ยนหัวคอลัมน์เป็น "ผู้ใช้งาน" + ใส่ป้ายบทบาท — **ต้องให้ทีมเคาะ**
- **คอลัมน์ IP Address ในภาพแสดง "LOG-2914"** ซ้ำกับคอลัมน์แรก — prototype ก็อปผิดแน่นอน → ใช้ `ip_address` จริง
  · ⚠️ ข้อมูลจริงทุกแถวเป็น `192.168.65.1` (IP ของ docker — SPEC AC-13 ระบุไว้แล้วว่ารันผ่าน docker โดยไม่มี proxy จะเห็น IP ของ docker) ไม่ใช่บั๊กฝั่ง frontend
- **รูปแบบรหัส**: ภาพเป็น `LOG-2914` (ตัวใหญ่) แต่จริงเป็น `log-004` → แนะนำแสดง `id.toUpperCase()` ให้หน้าตาตรงภาพ (แค่การแสดงผล ไม่กระทบข้อมูล)
- **ช่องค้นหาค้นอะไรได้บ้าง** — ภาพไม่มี placeholder · backend ค้นได้แค่ชื่อผู้กระทำ / ชื่อสาขา / `entity_id` (เช่น `bkg-012`)
  **ค้นด้วยรหัส log (LOG-xxx) หรือชื่อการกระทำภาษาไทยไม่ได้**
  → ใส่ placeholder บอกตามจริง: "ค้นหาชื่อผู้ใช้งาน สาขา หรือรหัสรายการ (เช่น bkg-012)" · debounce ~400ms · เปลี่ยนคำค้นแล้วกลับไปหน้า 1
  · ถ้าทีมอยากค้นด้วยการกระทำ แนะนำเพิ่ม dropdown กรอง `action` (API รองรับแล้ว) แทนการพิมพ์ — นอก prototype ต้องเคาะ
- **กรองสาขาแล้ว log ที่ไม่มีสาขาหายไป** (ของ superadmin/member ไม่มี `branch_id`) — ถูกต้องตาม backend แต่ผู้ใช้อาจงง
  → เห็นได้เฉพาะตอนเลือก "ทุกสาขา" (ถ้าเคาะ Gap ข้อแรกเป็น `actor_role=admin` ปัญหานี้หายไปเอง เพราะ admin มีสาขาเสมอ)
- **ไม่มี pagination ในภาพ แต่ API แบ่งหน้า (ค่าตั้งต้น 20 แถว)** — log เพิ่มทุกครั้งที่มีคนล็อกอิน/ทำรายการ จะยาวขึ้นเรื่อย ๆ
  → แนะนำใส่ `Pagination` เดิมใต้ตาราง (ซ่อนเมื่อ `total_pages <= 1` ให้หน้าตาเหมือนภาพตอนข้อมูลน้อย)
- **คอลัมน์ Admin ของแถวที่ไม่มีสาขา** (ถ้าเคาะให้แสดงทุกบทบาท): superadmin → บรรทัดล่าง "ทุกสาขา", member → "สมาชิก" (ใช้ `getRoleLabel` เดิม)
- **`utils/activityLog.js` แปลไว้ 27 จาก 29 action** — ขาด `room.add_image`, `room.delete_image` (enum เพิ่มทีหลัง) ต้องเติมให้ครบ
  (ตอนนี้ตกไป fallback แสดงค่าดิบภาษาอังกฤษ — กระทบกล่องกิจกรรมล่าสุดในแดชบอร์ด FE-31 ด้วย)
- **`detail` / `entity_id` ไม่มีที่แสดงในภาพ** → รอบนี้ไม่แสดง (ทำตาม prototype) · ถ้าอยากเห็นรายละเอียดต่อแถว (เช่น จองเลขไหน) ต้องแตก task เพิ่ม
- **ป้ายเมนู sidebar**: ภาพ 58 เขียน "Activity Log" (ตัวใหญ่) แต่ภาพ 52 และ `AdminShell` ตอนนี้เป็น "activity log" → แนะนำเปลี่ยนเป็น "Activity Log" ให้ตรงหัวข้อหน้า
- **เก็บตัวกรองไว้ใน URL** (`?branch_id=&search=&page=`) — prototype ไม่ได้บอก แต่ทำให้รีเฟรช/แชร์ลิงก์แล้วได้ผลเดิม และปุ่ม back ของ browser ใช้ได้ → แนะนำทำ
- **ข้อมูลจริงตอนนี้น้อยมาก** (curl ได้ 4 แถว เป็น `auth.login` ทั้งหมด และมีแถวของ admin แค่ 1 แถว) — ตอนเทส success/pagination
  ต้องสร้าง log เอง (เช่น ล็อกอินด้วยบัญชี admin ทั้ง 3 สาขา หรือแก้สาขาในหน้า FE-42 แล้วคืนค่า) ส่วน empty state เทสได้เลยด้วยการกรองสาขาที่ยังไม่มี log
- **token หมดอายุระหว่างเปิดหน้า (401)** — ตอนนี้ทั้งโซนผู้ดูแลแสดงเป็น error ธรรมดา ยังไม่มี flow refresh token/เด้งกลับหน้า login อัตโนมัติ
  → รอบนี้แสดง ErrorState + ข้อความจาก backend ("กรุณาเข้าสู่ระบบ") เหมือนหน้าอื่น · ถ้าอยากให้เด้งไป `/admin/login` ควรทำรวมทั้งโซนเป็น task แยก

---

**FE-47 · API layer + ตาราง Activity Log**
- ทำ: `listActivityLogs(params, signal)` ใน `api/adminApi.jsx` (ส่ง query ตามที่มี ตัดค่าว่างทิ้ง — `client.jsx` ทำให้อยู่แล้ว) · hook `useActivityLogs({ branchId, search, page })` คืน `logs`, `meta`, loading/error/refetch ·
  หน้า `/superadmin/activity-logs` แทน `ComingSoonPage` — h1 "Activity Log" + ตาราง 4 คอลัมน์ตาม section map (รหัสตัวใหญ่, เวลา `formatActivityTime`, ชื่อ + สาขา, การกระทำแปลไทย, `ip_address`) · ใช้ `actor_role` ตามที่เคาะใน Gap ข้อแรก ·
  `Pagination` ใต้ตาราง (ซ่อนเมื่อมีหน้าเดียว)
- ขึ้นกับ: FE-30 (AdminShell), FE-28 (guard)
- DoD: E2E ครบ 4 สถานะ — loading = skeleton แถวตาราง, error = ข้อความจาก backend + ปุ่มลองใหม่ (กดแล้วกลับมาได้จริง), empty = "ยังไม่มีประวัติการใช้งาน", success = จำนวนแถว/รหัส/เวลา/ชื่อ/สาขา/การกระทำ/IP ตรงกับ `GET /admin/activity-logs` จริง (เทียบ curl) เรียงใหม่สุดก่อน · **ทั้ง 29 action แปลเป็นไทยครบ ไม่มีค่าดิบภาษาอังกฤษหลุด** (เติม 2 ค่าที่ขาดใน `activityLog.js`) · เปลี่ยนหน้าแล้วได้ข้อมูลหน้าถัดไปจริง (เทสด้วย `page_size` เล็ก)

**FE-48 · ช่องค้นหา — `search`**
- ทำ: ช่องค้นหา + ไอคอนแว่นขยายตามภาพ · placeholder ตาม Gap · debounce ~400ms · เปลี่ยนคำค้นแล้ว reset เป็นหน้า 1 · ปุ่ม/ไอคอนล้างคำค้น · ตัดช่องว่างหัวท้ายก่อนส่ง
- ขึ้นกับ: FE-47
- DoD: E2E ครบ — ค้นด้วยชื่อผู้กระทำ / ชื่อสาขา / `entity_id` แล้วผลตรงกับ curl ที่ใช้คำค้นเดียวกัน · **ค้นแล้วไม่เจอ → empty state แบบบอกว่า "ไม่พบรายการที่ตรงกับคำค้น" (แยกจาก empty ตอนไม่มีข้อมูลเลย) พร้อมปุ่มล้างคำค้น** · พิมพ์รัว ๆ แล้วยิง request แค่ครั้งสุดท้าย (ตรวจจาก network จริง) · response เก่าที่มาช้าไม่ทับผลของคำค้นล่าสุด (`useAsync` abort ให้อยู่แล้ว ตรวจว่ายังทำงาน)

**FE-49 · dropdown กรองสาขา — `branch_id`**
- ทำ: dropdown ตามภาพ 58 ขวา — "ทุกสาขา" (ไม่ส่ง `branch_id`) + รายชื่อสาขาจาก `useAllBranches` เดิม · เครื่องหมายถูกหน้าตัวที่เลือก · reuse `SelectFilterDropdown` ถ้าหน้าตาเข้ากันได้ · เปลี่ยนสาขาแล้ว reset หน้า 1 · ใช้ร่วมกับคำค้นได้
- ขึ้นกับ: FE-47
- DoD: E2E ครบ — dropdown เองมี loading (ตอนโหลดรายชื่อสาขา) / error (โหลดสาขาไม่ได้ → ยังใช้ "ทุกสาขา" ได้ ไม่พังทั้งหน้า) · เลือกสาขาแล้วทุกแถวเป็นของสาขานั้น ตรงกับ curl `?branch_id=` · เลือกสาขาที่ไม่มี log → empty state · **ส่ง `branch_id` ผิดรูปแบบผ่าน URL (`?branch_id=abc`) → แสดง 400 "พารามิเตอร์ branch_id ต้องอยู่ในรูปแบบ brn-001" เป็นภาษาคน + ปุ่มล้างตัวกรอง** (ไม่ใช่หน้าขาว) · ปิด dropdown ด้วยคลิกข้างนอกได้ (`useClickOutside` เดิม)

**FE-50 · ตัวกรองใน URL + เมนู sidebar**
- ทำ: sync `branch_id` / `search` / `page` กับ query string (`useSearchParams`) — เปิดลิงก์ที่มีตัวกรองแล้วได้ผลเดิม · `page` ที่ไม่ใช่จำนวนเต็มบวกใน URL ให้ตกเป็น 1 ฝั่ง client ก่อนยิง · เปลี่ยนป้ายเมนูเป็น "Activity Log" (ตาม Gap)
- ขึ้นกับ: FE-48, FE-49
- DoD: รีเฟรชหน้าแล้วตัวกรอง + หน้าเดิมยังอยู่และผลเหมือนเดิม · ปุ่ม back ของ browser ย้อนตัวกรองได้ · **เปิด `?page=0` แล้วไม่เจอ 400 (ถูกแก้เป็นหน้า 1 ก่อนยิง)** · เมนู Activity Log active ทุกสถานะของหน้า

**FE-51 · Responsive + Visual QA**
- ทำ: ไล่เทียบภาพ 58 ทีละจุด (กรอบเดียวครอบทั้งแถบค้นหาและตาราง, ความกว้างคอลัมน์, ตัวหนา/ตัวจางของบรรทัดล่าง) · จอแคบ: แถบค้นหา + dropdown ซ้อนกันเป็น 2 แถว · ตารางเลื่อนแนวนอนในกรอบตัวเองแบบเดียวกับ `StaffPage` (prototype ไม่มีภาพ mobile — บันทึกเหตุผลในคอมเมนต์ CSS)
- ขึ้นกับ: FE-47…FE-50
- DoD: ตรวจ responsive จริงที่ 390/820/1440px ไม่มี horizontal scroll ของทั้งหน้า · dropdown ไม่ล้นจอที่ 390px · `npm run build` ไม่มี warning · `npm test` เดิมยังผ่าน · `eslint` สะอาด · ไม่มีไฟล์ backend ถูกแก้ · ไม่มี console error
