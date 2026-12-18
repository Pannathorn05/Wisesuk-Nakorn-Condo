# Changelog: Activity log (หน้าเว็บ)

ใหม่สุดอยู่บน · คัดจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") ตรงตัว · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/05-reporting/002-activity-log/CHANGELOG.md)

## 2026-12-18 — `admin.unassign` แสดงชื่อคนที่ถูกปลด (backend 97c8278)
- `utils/activityLog.jsx`: "ปลดผู้ดูแลออกจากสาขา สมหญิง งานดี (a@x.com) สาขา บางแค (มีผู้ดูแลคนใหม่แทน)" · log ก่อน 2026-12-15 ไม่มี name/email → แสดงแบบเดิม (ชื่อสาขาอย่างเดียว)
- ตรวจ: test 146/146 · `CI=true` build ผ่าน · DB ในเครื่องยังไม่มี log `admin.unassign` จึงยังไม่ได้ดูของจริง

## 2026-12-08 — คำนำหน้าชื่อในรายละเอียดที่แก้
- `CHANGE_FIELDS` ใน `utils/activityLog.jsx` เพิ่ม `name_prefix` (แสดง นาย / นาง / นางสาว / ไม่ระบุ) · ทำพร้อม FE-101 ที่ [001-dashboard](../001-dashboard/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-41 และ FE-47–FE-51 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-FE/10-superadmin-activity-logs.md`

### สถานะการ implement หน้า Activity Log (2026-10-01)

ครบทั้ง FE-47–FE-51 ตามที่ระบุใน [10-superadmin-activity-logs.md](../../../../docs/Task-FE/10-superadmin-activity-logs.md) — ขยายขอบเขตใน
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
