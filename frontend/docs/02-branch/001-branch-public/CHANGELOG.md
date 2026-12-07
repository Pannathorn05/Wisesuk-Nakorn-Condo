# Changelog: Branch public (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") และ `docs/Task-FE/01-homepage.md` · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/02-branch/001-branch-public/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-32, 33, 35 และ FE-02–FE-13, FE-19–FE-20 ย้ายมาจาก `docs/SPEC.md`, `docs/Task-FE/01-homepage.md`, `02-branches.md`, `04-contact.md`

## 2026-10-04 — เขียนเอกสารหน้าแรกใหม่ให้ตรงกับโค้ดจริง
- ตรวจจากโค้ดและเปิดหน้าจริงใน browser กับ backend ที่รันอยู่ · จุดที่ต่างจาก prototype หรือแผนเดิมทำเครื่องหมาย ⚠️ ปัญหาที่ค้างทำเครื่องหมาย 🔴 (ดู tasks/FRONTEND.md ส่วนที่ 1)
- 🔴 ยืนยันใน browser จริง: CTA ไม่อัปเดตตอน logout บนหน้าแรก จนกว่าจะรีโหลด
- `/branches` ถูกยิง 2 ครั้งต่อการเปิดหน้าแรก (production) · 4 ครั้งใน dev เพราะ StrictMode — วัดจริงใน browser
- ข้อมูลจริง ณ วันนั้น (curl): 3 สาขา active ทั้งหมด · `cover_image_url` ว่างทุกสาขา · daily: 500 / ไม่มี / 950 · monthly: 2,200–3,400 / 3,500–4,500 / 7,700–10,000 · `line_id` = `@wisetsuk` ทุกสาขา

## 2026-10-01 — พบลำดับสาขาสลับบนหน้า Guest
- ระหว่างทำหน้าจัดการสาขา: ทุกสาขามี `created_at` เท่ากัน และ backend `ORDER BY created_at` ไม่มีตัวตัดสินเสมอ → สาขาที่เพิ่งแก้กระโดดไปท้าย · หน้า superadmin เรียงเองแล้ว แต่หน้า Guest (`GET /branches`) ยังสลับได้ (ดู backlog ฝั่ง backend B-M8)

## 2026-08-15 — หน้าสาขา (FE-08–FE-13) เสร็จ
- `src/components/branch/` (BranchListRow, BranchGallery, BranchMapPanel, OtherBranchesSidebar, BranchInfoCard, BranchAmenitiesCard, NearbyPlacesSection), `src/components/icons/amenityIconMap.js` (ครบ 12 icon จริงจาก `GET /api/v1/amenities` + fallback)
- `src/utils/branchChips.js`, `branchStay.js`, `nearbyPlaces.js`, `mapEmbed.js` — logic ตามกฎใน Gap ของ `02-branches.md` (เช็ค key หายไม่ใช่ค่า 0, ห้ามเดาตัวเลขที่ไม่มี field รองรับ)
- เชื่อมจริง: `GET /api/v1/branches` (list + sidebar "สาขาอื่น"), `GET /api/v1/branches/:branchID` (detail, แยกข้อความ 400 "รหัสสาขาไม่ถูกต้อง" กับ 404 "ไม่พบสาขาที่ต้องการ")
- Deep-link `/branches/:id/map` ทำงานถูกต้อง (tab แผนที่ active ทันทีไม่ต้องกด) — ตรวจผ่าน screenshot จริง
- ตรวจแล้ว: `npm test` ผ่าน, `npm run build` compile สำเร็จไม่มี warning, responsive จริงที่ 390/820/1440px ผ่านครบ (CDP mobile viewport), backend ไม่ถูกแก้
- **เรื่องรูปภาพที่ต้องรู้**: มีรูปจริง (ไม่มีลายน้ำ) อยู่ใน `src/assets/45/` และ `src/assets/bk/` ใช้แสดงเป็น gallery/cover ของ 2 สาขานั้นแล้ว — ส่วน `src/assets/ckp/` (เจริญกรุงเพลส) **ทั้ง 4 ไฟล์มีลายน้ำ "RentHub.in.th Verifiled Photo" ติดอยู่** (รูปจากเว็บ listing เจ้าอื่น ไม่ใช่รูปของธุรกิจนี้เอง) โค้ดจึง**ตั้งใจไม่ใช้ไฟล์ชุดนี้** ปล่อยให้ตกไปที่ placeholder ไอคอนแทน — ไม่ได้ลบไฟล์ทิ้งเผื่อต้องตรวจสอบ/เปลี่ยนเอง แต่ห้ามเอาขึ้นเว็บจริงตามที่เป็นอยู่ ต้องหารูปจริงของสาขานี้มาแทนก่อนขึ้นโปรดักชัน
- หมายเหตุตอนย้าย: ไฟล์ทั้งหมดย้ายไป `front-office/branches/` เมื่อ 2026-10-16 และนามสกุลเป็น `.jsx`

## 2026-08-15 — หน้าแรก (FE-02–FE-07) เสร็จ
- `src/components/home/` (Hero, Facilities, Branches, StayType, CTA) · เชื่อม `GET /api/v1/branches` จริง
- ตรวจแล้ว: `npm test` ผ่าน (2/2), `npm run build` compile สำเร็จไม่มี warning, responsive ตรวจจริงที่ 390/820/1440px ผ่านครบ, ไม่มีไฟล์ backend ถูกแก้
- Gap ณ วันนั้น: `Branch.cover_image_url` และ `RoomType.image_url` ยังว่างเปล่าทุกรายการ หน้าเว็บ fallback เป็น placeholder ไอคอนอาคารไปก่อน

## ไม่ระบุวัน — หน้าติดต่อเรา (FE-19–FE-20) เสร็จ
- ตาราง "สถานะรายหน้า" ใน `docs/Task-FE/README.md` บันทึกว่า implement แล้ว แต่ไม่มีหัวข้อผลการตรวจแยก
