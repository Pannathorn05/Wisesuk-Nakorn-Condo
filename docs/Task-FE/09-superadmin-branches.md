# Phase FE-9 — หน้าจัดการสาขา (Super Admin)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 43–44 (รูปภาพที่ 56–57)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 56 | 43 | หน้าจัดการสาขาทั้ง 3 สาขา — ตาราง 3 คอลัมน์ (สาขา / รายละเอียด / จัดการ) ลิงก์ "แก้ไข" ต่อแถว |
| 57 | 44 | หน้าแก้ไขรายละเอียดของสาขาที่เลือก — 4 การ์ด (รายละเอียดสาขา / สิ่งอำนวยความสะดวก / สถานที่ใกล้เคียง / รูปภาพ) แต่ละการ์ดมีปุ่ม "แก้ไขข้อมูล" + ปุ่ม ยกเลิก/บันทึก ท้ายหน้า |

> ✅ **implement แล้ว 2026-10-01** — ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
> Gap ทุกข้อใช้ทางเลือกที่ "แนะนำ" ไว้ด้านล่าง · ผลตรวจและสิ่งที่เจอเพิ่มดู `README.md` หัวข้อ "สถานะการ implement หน้าจัดการสาขา"

DoD ทุก task ที่ยิง API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
ส่วนที่เป็นฟอร์มต้องครอบคลุม **submitting (ปุ่ม disabled กันกดซ้ำ) + error รายฟิลด์จาก 422** ด้วย
ข้อความ error ใช้ `error.message` / `error.fields` จาก backend ตรง ๆ — ไม่เขียนข้อความเอง

---

## Section map จาก prototype

**หน้ารายการ (ภาพ 56)** — อยู่ใน `AdminShell` เดิม (FE-30) เมนู "จัดการสาขา" active
1. h1 "จัดการสาขา" (ไม่มีปุ่มเพิ่มสาขา — ตรงกับ backend ที่ไม่มี endpoint สร้าง/ลบสาขา ✓)
2. ตาราง 3 คอลัมน์:
   | คอลัมน์ | เนื้อหา |
   |---|---|
   | สาขา | ชื่อสาขา |
   | รายละเอียด | ข้อความคงที่ "สาขา สิ่งอำนวยความสะดวก สถานที่ใกล้เคียง รูปภาพ" เหมือนกันทุกแถว (บอกว่าแก้อะไรได้บ้าง — ดู Gap) |
   | จัดการ | ลิงก์ "แก้ไข" → หน้าแก้ไขของสาขานั้น |

**หน้าแก้ไข (ภาพ 57)** — h1 "รายละเอียดสาขา{ชื่อสาขา}" แล้วตามด้วยการ์ด 4 ใบ
1. **รายละเอียดสาขา** — grid 3 คอลัมน์:
   | ป้าย | ค่าในภาพ | field จริง |
   |---|---|---|
   | รายวัน | เริ่มต้น 500 บาท/วัน | `daily_price_from` |
   | รายเดือน | เริ่มต้น 2,200 - 3,400 บาท/เดือน | `monthly_price_min` + `monthly_price_max` |
   | เงินประกัน | จ่ายล่วงหน้า 3 เดือนของราคาห้องพัก | ⚠️ ข้อความ แต่ `deposit` เป็นตัวเลข (ดู Gap) |
   | ค่าน้ำ | 17 บาท/ยูนิต | `water_rate` |
   | ค่าไฟ | 7 บาท/ยูนิต | `electric_rate` |
   | ที่จอดรถ | ฟรี | ⚠️ **ไม่มี field** (ดู Gap) |
   | จำนวนตึก | 2 ตึก 5 ชั้น/ตึก | `building_count` + `floor_count` |
   | Line | @wisetsuk | `line_id` |
   | เบอร์โทรศัพท์ | 02-872-7800, 084-702-8970 | `phones[]` (คั่นด้วย `, `) |
   | ที่อยู่ (textarea เต็มแถว) | 679, 223 ซอย ประชาอุทิศ 45 ... | `address` |

   ปุ่ม "แก้ไขข้อมูล" ขวาล่างของการ์ด
2. **สิ่งอำนวยความสะดวก** — checkbox + ไอคอน + ชื่อ 2 คอลัมน์ (ภาพมี 8 รายการ: TV, ตู้เย็น, เครื่องปรับอากาศ, ลิฟต์, เครื่องทำน้ำอุ่น, เฟอร์นิเจอร์-ตู้ เตียง, keycard, รปภ.) + ปุ่ม "แก้ไขข้อมูล"
3. **สถานที่ใกล้เคียง** — 3 กล่องย่อย เรียง: **สถานศึกษา**, **ห้างสรรพสินค้าและแหล่งช้อปปิ้ง**, **โรงพยาบาล**
   แต่ละกล่องเป็นแถว 2 ช่อง (สถานที่ | ระยะทาง) + ปุ่ม "แก้ไขข้อมูล" ของกล่องตัวเอง
4. **รูปภาพ** — กล่อง dropzone เส้นประ "คลิกเพื่ออัปโหลดตัวอย่างห้องพัก / รองรับ JPG, PNG ขนาดไม่เกิน 5MB" + ปุ่ม "แก้ไขข้อมูล"
5. ท้ายหน้า: **ยกเลิก** (secondary) + **บันทึก** (primary)

---

## API จริงที่มีอยู่แล้ว (`docs/openapi.yaml` + curl จริงกับ backend ที่รันอยู่ 2026-10-01)

- **`GET /api/v1/superadmin/branches`** → `{ data: Branch[] }` **รวมสาขาที่ปิดใช้งาน** — มี `listAllBranches` ใน `api/superadminApi.jsx` แล้ว (FE-35)
  curl จริงได้ 3 สาขา (brn-001/002/003) ตรงกับภาพ 56 · แต่ละก้อน**มี `amenities`, `nearby_places`, `images` ฝังมาด้วยครบ**
  (brn-001: amenities 14, nearby 12, images 15 · `cover_image_url` ว่างทุกสาขา)
- **ไม่มี `GET` รายละเอียดสาขาเดี่ยวฝั่ง superadmin** — `GET /api/v1/branches/{id}` ของ Guest คืน **404 ถ้าสาขาปิดใช้งาน**
  → หน้าแก้ไขต้องดึงจาก `GET /superadmin/branches` แล้วหา `id` เอง (ดู Gap)
- **`GET /api/v1/amenities`** → master list ทั้งหมด **24 รายการ** (`amt-001…amt-024`) มี `amenityApi` อยู่แล้ว
- เขียนทุกเส้นต้องส่ง **`?branch_id=brn-xxx` ทาง query** (ไม่ใช่ body) — superadmin ไม่ส่งได้
  `400 "กรุณาระบุสาขา (branch_id)"` (**curl ยืนยันแล้ว**)
- **`PUT /api/v1/admin/branch?branch_id=`** — `UpdateBranchRequest` **แทนที่ทั้งชุด** required `name`, `building_count`, `floor_count`
  - ฟิลด์ที่ไม่ส่ง → **ถูกล้างเป็นค่าว่าง/0/NULL** (ยกเว้น `cover_image_url` ที่คงเดิม) · **ไม่ส่ง `phones` อาจได้ 500** → ส่ง `[]` ถ้าไม่มีเบอร์
  - `422`: ชื่อว่าง/ยาวเกิน 200, `building_count`/`floor_count` < 1, ค่าน้ำ/ค่าไฟติดลบ, `monthly_price_max < monthly_price_min`
  - สำเร็จ `200` คืน `Branch` ทั้งก้อน (พร้อม images/amenities/nearby_places)
- **`PUT /api/v1/admin/branch/amenities?branch_id=`** — `{ amenity_ids: ["amt-001", ...] }` แทนที่ทั้งชุด · `[]` = ล้างหมด
  - ⚠️ ไม่อยู่ใน transaction: id ไม่มีจริง → `500`, id ซ้ำ → `409` **หลังจากลบรายการเดิมไปแล้ว**
- **`PUT /api/v1/admin/branch/nearby?branch_id=`** — `{ items: [{category, name, distance, sort_order}] }` แทนที่ทั้งชุด**ทุกหมวด**
  - `category` เป็น free text — ข้อมูลจริงใช้ `education` / `shopping` / `hospital`
  - `name` ว่าง → `422` `fields.items` "รายการที่ N ยังไม่ได้กรอกชื่อสถานที่" · ไม่ส่ง `items` = ลบทั้งหมด · ไม่อยู่ใน transaction
- **`POST /api/v1/admin/branch/images/upload?branch_id=`** — multipart `image` (+`caption`, `sort_order`) · JPG/PNG/WEBP ≤ 5MB
  → `201 BranchImage` · ไฟล์ผิดชนิด/ใหญ่เกิน → `400` · caption ไม่ใช่ UTF-8 → `422`
- **`DELETE /api/v1/admin/branch/images/{imageID}?branch_id=`** → `204` · รูปไม่มี/ของสาขาอื่น → `404`
- **`POST /api/v1/admin/branch/cover?branch_id=`** — multipart `image` → `200 Branch` (มีอยู่แต่ prototype ไม่ได้วาดช่องรูปปก ดู Gap)
- ทุกเส้นอยู่หลัง guard `RequireRole roles={["superadmin"]}` (FE-28) — backend เช็ค role อีกชั้น (`401`/`403`)

---

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement ไม่ใช่เดาเอง

- 🔴 **[สำคัญที่สุด] `PUT /admin/branch` แทนที่ทั้งชุด แต่ฟอร์มใน prototype มีไม่ครบทุก field**
  prototype ไม่มีช่อง `name`, `tagline`, `description`, `email`, `latitude`, `longitude`, `map_url`, `advance_payment`, `contract_fee`
  ถ้าส่งแค่ช่องที่เห็นในฟอร์ม → **ข้อมูลเหล่านี้ถูกล้างทิ้งจริงในฐานข้อมูล** (พิกัดหาย → หน้าแผนที่ของ Guest พัง, `contract_fee` = 0 → ใบจองรายเดือนยอด 0)
  → **บังคับ: สร้าง payload จาก `Branch` ก้อนล่าสุดที่โหลดมา แล้วทับเฉพาะช่องที่แก้** (merge ไม่ใช่ส่งเฉพาะฟอร์ม)
  ห้ามส่ง `cover_image_url` เพื่อคงรูปเดิม · `phones` ส่ง `[]` เสมอถ้าว่าง · เขียน unit test ของฟังก์ชันสร้าง payload ด้วย
- 🔴 **ไม่มี endpoint ดึงสาขาเดี่ยวฝั่ง superadmin** — ใช้ `GET /api/v1/branches/{id}` ของ Guest ไม่ได้เพราะสาขาปิดใช้งานจะ 404
  → **แนะนำ: ดึง `GET /superadmin/branches` แล้ว `find(b => b.id === branchId)`** (3 สาขา ข้อมูลไม่ใหญ่)
  ไม่เจอ id → แสดง "ไม่พบสาขาที่ต้องการ" + ลิงก์กลับหน้ารายการ (เป็น empty/not-found state ฝั่ง client)
- 🔴 **ปุ่ม "แก้ไขข้อมูล" รายการ์ด + ปุ่ม "ยกเลิก/บันทึก" ท้ายหน้า — prototype ไม่บอกว่าทำงานคู่กันยังไง**
  backend แยกเป็น 4 endpoint อิสระ และ 2 เส้น (amenities, nearby) **ไม่อยู่ใน transaction** — ถ้ากด "บันทึก" ครั้งเดียวแล้วยิงต่อกัน 4 เส้น
  พังกลางทางจะได้ข้อมูลครึ่ง ๆ กลาง ๆ
  → **แนะนำ**: ช่องในการ์ดเป็น read-only จนกด "แก้ไขข้อมูล" → การ์ดนั้นเข้าโหมดแก้ไข ·
  ปุ่ม "บันทึก" ท้ายหน้า = ยิงเฉพาะการ์ดที่ถูกแก้ **ทีละเส้นตามลำดับ** (รายละเอียด → สิ่งอำนวยฯ → สถานที่ → รูป)
  หยุดที่เส้นแรกที่ error และบอกชัดว่าการ์ดไหนบันทึกแล้ว/ยังไม่ได้บันทึก ·
  "ยกเลิก" = ทิ้งการแก้ทั้งหมดกลับค่าเดิม (ถ้ามีการแก้ค้าง confirm ก่อน) แล้วกลับหน้ารายการ — **ต้องให้ทีมเคาะ**
- **"เงินประกัน" ในภาพเป็นข้อความ ("จ่ายล่วงหน้า 3 เดือนของราคาห้องพัก") แต่ `deposit` เป็นตัวเลข** (ข้อมูลจริงทุกสาขา = 0)
  → แนะนำทำเป็นช่องตัวเลข "บาท" ตาม backend · ถ้าอยากได้ข้อความแบบในภาพต้องขอ backend เพิ่ม field (นอกขอบเขต)
- **"ที่จอดรถ: ฟรี" ไม่มี field ใน `Branch`** — ที่จอดรถเป็น amenity (`amt-002 parking`, `amt-007 motorcycle-parking`)
  → แนะนำ**ตัดช่องนี้ออกจากการ์ดรายละเอียด** (จัดการผ่านการ์ดสิ่งอำนวยความสะดวกแทน) ห้าม hardcode "ฟรี"
- **"รายวัน" ของสาขาที่ไม่มีห้องรายวัน** — brn-002 ไม่มี key `daily_price_from` เลย → ช่องว่าง + placeholder "ไม่มีห้องรายวัน"
  · ตอนบันทึกถ้าช่องว่างต้อง**ไม่ส่ง key** (ไม่ใช่ส่ง 0) ไม่งั้นสาขาจะกลายเป็นมีห้องรายวันราคา 0 บาทบนหน้า Guest
- **ช่องรวมในภาพต้องแยกเป็นช่องย่อยตอนแก้ไข**: "รายเดือน" → min/max 2 ช่อง (validate min ≤ max ก่อนยิง), "จำนวนตึก" → ตึก/ชั้นต่อตึก 2 ช่อง (≥ 1),
  "เบอร์โทรศัพท์" → แยก/รวมด้วย `,` (trim + ตัดค่าว่าง) — โหมดอ่านแสดงรวมแบบในภาพได้
- **การ์ดสิ่งอำนวยความสะดวก: ภาพมี 8 รายการ แต่ master มี 24** และสาขาจริงใช้ 14–19 รายการ
  → แสดง**ทั้ง 24 รายการจาก `GET /amenities`** (ห้าม hardcode 8 รายการ) ติ๊กตาม `branch.amenities` · ใช้ `amenityIconMap` เดิม
  · ส่งเฉพาะ id จาก master + dedupe ก่อนยิง (กัน 500/409 ที่ลบรายการเดิมไปแล้ว)
- **สถานที่ใกล้เคียง: `PUT /nearby` แทนที่ทุกหมวดพร้อมกัน แต่ prototype มีปุ่มแก้ไขแยกรายหมวด**
  → ตอนบันทึกหมวดใดก็ต้อง**ส่ง items ของทั้ง 3 หมวดรวมกัน** (หมวดที่ไม่ได้แก้ส่งค่าเดิม) ไม่งั้นหมวดอื่นหายหมด
  · map ป้าย: สถานศึกษา = `education`, ห้างสรรพสินค้าฯ = `shopping`, โรงพยาบาล = `hospital` · หมวดอื่นที่อาจมีในอนาคตต้องส่งคืนไปด้วยไม่ทิ้ง
  · prototype ไม่มีปุ่มเพิ่ม/ลบแถว แต่ข้อมูลจริงมี 3–8 แถวต่อหมวด → **แนะนำเพิ่มปุ่ม "+ เพิ่มสถานที่" และไอคอนลบรายแถว** ต้องเคาะ
- **การ์ดรูปภาพ**: ข้อความ "คลิกเพื่ออัปโหลด**ตัวอย่างห้องพัก**" น่าจะก็อปมาจากหน้าห้องพัก → แนะนำเปลี่ยนเป็น "รูปสาขา"
  · prototype ไม่แสดงรูปที่มีอยู่ แต่จริงมี 15–45 รูปต่อสาขา → **แนะนำแสดง grid thumbnail + ปุ่มลบรายรูป** (`DELETE images/{id}`) เหนือ dropzone
  · ข้อความในภาพบอก JPG/PNG แต่ backend รับ WEBP ด้วย → ใช้ตาม backend (JPG/PNG/WEBP ≤ 5MB) ตรวจฝั่ง client ก่อนอัปโหลด
  · `POST /branch/cover` (รูปปก) ไม่มีใน prototype — `cover_image_url` ว่างทุกสาขาอยู่แล้ว **รอบนี้ไม่ทำ** บันทึกไว้เป็นงานถัดไป
- **คอลัมน์ "รายละเอียด" ในภาพ 56 เป็นข้อความคงที่เหมือนกันทุกแถว** → แนะนำแสดงเป็นข้อความเฉย ๆ ตามภาพ
  (ทางเลือก: ทำเป็นลิงก์ anchor ไปยังการ์ดนั้นในหน้าแก้ไข) · ถ้าสาขา `is_active = false` แนะนำเติม badge "ปิดใช้งาน" ข้างชื่อ (ภาพไม่มี ต้องเคาะ)
  · **ไม่มี field `is_active` ใน `UpdateBranchRequest`** → เปิด/ปิดสาขาจากหน้านี้ไม่ได้ (ไม่ทำ)
- **การบันทึกฝั่ง superadmin กระทบหน้า Guest ทันที** (ราคา/amenities/รูปบนหน้า Branches, BranchDetail, Room Search) → ตอนเทสให้ใช้ข้อมูลทดสอบ
  แล้ว**คืนค่าเดิมทุกครั้ง** (เช่น `docker compose run --rm seed` ถ้าทำได้ หรือบันทึกค่าเดิมกลับด้วยมือ)

---

**FE-40 · API layer + หน้ารายการสาขา (ภาพ 56)**
- ทำ: เพิ่มใน `api/superadminApi.jsx` → `updateBranch(branchId, body)`, `setBranchAmenities(branchId, ids)`, `replaceBranchNearby(branchId, items)`,
  `uploadBranchImage(branchId, file)`, `deleteBranchImage(branchId, imageId)` (ทุกตัวส่ง `branch_id` ทาง query) · reuse `listAllBranches` เดิม ·
  hook `useAllBranches` · หน้า `/superadmin/branches` แทน `ComingSoonPage` — h1 + ตาราง 3 คอลัมน์ + ลิงก์ "แก้ไข" → `/superadmin/branches/:branchId`
- ขึ้นกับ: FE-30 (AdminShell), FE-28 (guard), FE-35 (`superadminApi`)
- DoD: E2E ครบ 4 สถานะ — loading = skeleton แถวตาราง, error = ข้อความ + ปุ่มลองใหม่, empty = "ยังไม่มีสาขา", success = 3 แถว ชื่อตรงกับ `GET /superadmin/branches` จริง (เทียบ curl) · กด "แก้ไข" ไปถูก URL · เมนู "จัดการสาขา" active ทั้งหน้ารายการและหน้าแก้ไข

**FE-41 · หน้าแก้ไขสาขา — โหลดข้อมูล + โครง 4 การ์ด (โหมดอ่าน)**
- ทำ: route `/superadmin/branches/:branchId` · hook `useBranchForEdit(branchId)` ดึง `GET /superadmin/branches` + `GET /amenities` คู่กัน (`Promise.all` ตาม pattern `useStaffList`) แล้วหาสาขาตาม id (ตาม Gap) · h1 "รายละเอียดสาขา{name}" · 4 การ์ดโหมดอ่านตาม section map (ยังไม่มี logic บันทึก) · ปุ่ม ยกเลิก/บันทึก ท้ายหน้า (ยังไม่ผูก)
- ขึ้นกับ: FE-40
- DoD: E2E ครบ 4 สถานะ — loading = skeleton การ์ด, error = ข้อความ + ปุ่มลองใหม่, **not-found = id ไม่มีจริง (เช่น `/superadmin/branches/brn-999`) เห็น "ไม่พบสาขาที่ต้องการ" + ลิงก์กลับ**, success = ทุกค่าตรงกับ response จริงของทั้ง 3 สาขา · brn-002 ช่องรายวันแสดง "ไม่มีห้องรายวัน" (ไม่ใช่ 0 หรือ undefined) · ตัวเลข 0 แสดงเป็น "0"

**FE-42 · การ์ด "รายละเอียดสาขา" — `PUT /admin/branch?branch_id=`**
- ทำ: กด "แก้ไขข้อมูล" → ช่องแก้ได้ (แยกช่องย่อยตาม Gap) · validate ฝั่ง client ให้ตรงกฎ backend (ตึก/ชั้น ≥ 1, ค่าน้ำ/ไฟ ≥ 0, min ≤ max) · **ฟังก์ชัน `buildUpdateBranchPayload(branch, form)` merge จาก `Branch` เดิม** (ตาม Gap ข้อแรก) + unit test · สำเร็จ → อัปเดต state ด้วย `Branch` ที่ backend คืนมา
- ขึ้นกับ: FE-41
- DoD: E2E ครบ idle/submitting (ปุ่ม disabled กันกดซ้ำ)/error/success · **รวม 422 จริงอย่างน้อย 2 เคส: `monthly_price_max < min` และ `floor_count = 0` → error ใต้ช่องจาก `error.fields`** · **ตรวจ payload จาก network จริง: มี `name`/`tagline`/`description`/`email`/`latitude`/`longitude`/`map_url`/`advance_payment`/`contract_fee` ค่าเดิมครบ ไม่มี `cover_image_url`** · หลังบันทึก หน้า Guest `/branches/:id` แสดงค่าใหม่ และแผนที่ยังทำงาน · brn-002 บันทึกแล้วยังไม่มี `daily_price_from`

**FE-43 · การ์ด "สิ่งอำนวยความสะดวก" — `PUT /admin/branch/amenities?branch_id=`**
- ทำ: แสดง checkbox ครบ 24 รายการจาก `GET /amenities` + ไอคอนจาก `amenityIconMap` เดิม 2 คอลัมน์ · ติ๊กตาม `branch.amenities` · โหมดอ่าน = checkbox disabled · บันทึกส่ง `amenity_ids` ที่ dedupe แล้ว
- ขึ้นกับ: FE-41
- DoD: E2E ครบ idle/submitting/error/success · **รวม 409/500 แสดงเป็นภาษาคน + บอกให้ผู้ใช้กดลองใหม่ (เพราะรายการเดิมถูกลบไปแล้ว — ตามที่ spec ระบุ)** · ติ๊กออกทั้งหมดแล้วบันทึก = ส่ง `[]` และหน้า Guest ไม่แสดง amenities ของสาขานั้น · ติ๊กกลับแล้วตรงกับค่าเดิม

**FE-44 · การ์ด "สถานที่ใกล้เคียง" — `PUT /admin/branch/nearby?branch_id=`**
- ทำ: จัดกลุ่ม `nearby_places` ตาม `category` เป็น 3 กล่อง (education → shopping → hospital ตามลำดับในภาพ) · แต่ละกล่องแก้ได้อิสระ (+ ปุ่มเพิ่ม/ลบแถวถ้าทีมเคาะตาม Gap) · **บันทึกกล่องใดก็ส่ง items รวมทุกหมวด** โดย `sort_order` = ลำดับในกล่อง
- ขึ้นกับ: FE-41
- DoD: E2E ครบ idle/submitting/error/success · **รวม 422 เมื่อชื่อสถานที่ว่าง → แสดง "รายการที่ N ยังไม่ได้กรอกชื่อสถานที่" จาก `fields.items`** (กันฝั่ง client ก่อนก็ได้ แต่ต้องรองรับ 422 จริงด้วย) · **แก้หมวดโรงพยาบาลแล้วหมวดสถานศึกษา/ห้างยังอยู่ครบ (เทียบ curl ก่อน-หลัง)** · ลำดับหลังบันทึกตรงกับที่จัดไว้

**FE-45 · การ์ด "รูปภาพ" — `POST images/upload` + `DELETE images/{id}`**
- ทำ: dropzone คลิก/ลากไฟล์ (ข้อความตาม Gap) · ตรวจชนิด JPG/PNG/WEBP + ≤ 5MB ก่อนยิง · grid รูปที่มีอยู่ + ไอคอนลบ + confirm (ตาม Gap) · อัปโหลดทีละไฟล์แสดง progress/สถานะต่อไฟล์
- ขึ้นกับ: FE-41
- DoD: E2E ครบ 4 สถานะของ grid (loading/empty = "ยังไม่มีรูป"/error+ลองใหม่/success) + idle/uploading/error/success ของการอัปโหลด · **รวม 400 ไฟล์ผิดชนิด/ใหญ่เกิน (ทดสอบโดยปิด client check ชั่วคราวหรือยิงตรง) และ 404 ลบรูปที่ถูกลบไปแล้ว แสดงเป็นภาษาคน** · อัปโหลดสำเร็จรูปขึ้นใน grid และหน้า Guest gallery · ยกเลิก confirm ลบแล้วไม่มี DELETE ถูกยิง · ลบรูปทดสอบทิ้งหลังเทส

**FE-46 · ปุ่ม ยกเลิก/บันทึก ท้ายหน้า + Responsive / Visual QA**
- ทำ: ผูกปุ่มท้ายหน้าตามที่ทีมเคาะใน Gap (แนะนำ: บันทึก = ยิงเฉพาะการ์ดที่ dirty ทีละเส้น หยุดเมื่อ error · ยกเลิก = confirm ถ้ามีการแก้ค้างแล้วกลับหน้ารายการ) · เตือนก่อนออกจากหน้าเมื่อมีการแก้ค้าง · ไล่เทียบภาพ 56–57 ทีละจุด · grid 3 คอลัมน์ของการ์ดรายละเอียดยุบเป็น 1 คอลัมน์บนจอแคบ (prototype ไม่มีภาพ mobile — บันทึกเหตุผลในคอมเมนต์ CSS)
- ขึ้นกับ: FE-42…FE-45
- DoD: บันทึกหลายการ์ดพร้อมกันแล้วทุกการ์ดบันทึกจริง (เทียบ curl) · จำลองการ์ดที่ 2 error → การ์ดที่ 1 บันทึกแล้ว การ์ดที่ 3–4 ไม่ถูกยิง และ UI บอกสถานะถูกต้อง · ตรวจ responsive จริงที่ 390/820/1440px ไม่มี horizontal scroll · `npm run build` ไม่มี warning · `npm test` ผ่าน (รวม test ของ `buildUpdateBranchPayload`) · `eslint` สะอาด · ไม่มีไฟล์ backend ถูกแก้ · **ข้อมูล seed ถูกคืนค่าหลังทดสอบ**
