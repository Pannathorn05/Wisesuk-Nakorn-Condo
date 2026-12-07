# Changelog: Branch management (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/02-branch/002-branch-management/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs และเพิ่ม AC-51
- spec AC-40 และ FE-40–FE-46, FE-71–FE-76 ย้ายมาจาก `docs/SPEC.md`, `docs/Task-FE/09-superadmin-branches.md`, `14-admin-branch.md`
- เพิ่ม AC-51 หน้ารายละเอียดสาขาของ admin สาขา (เขียนจากโค้ดจริง)

## 2026-10-15 — หน้าแก้ไขสาขาของ superadmin เปลี่ยนเป็นแบบเดียวกับ admin (ผู้ใช้สั่งตรง)
- `/superadmin/branches/:id` เดิม (FE-41…FE-46) เป็น "แก้ในการ์ด + ปุ่มบันทึก/ยกเลิกรวมท้ายหน้า" → เปลี่ยนเป็น**การ์ดอ่าน + modal แยกต่อการ์ด บันทึกทีละการ์ด เต็มความกว้าง** เหมือนหน้า admin (FE-71…FE-76) ทุกอย่าง
- แยกเนื้อหาหน้า admin เป็น `pages/admin/Branch/BranchDetailView.jsx` ใช้ร่วม 2 บทบาท ต่างกันแค่ `branchId`: admin = `undefined` (ไม่ส่ง `branch_id`) · superadmin = id ของสาขาที่เลือก (**ต้องส่ง** ไม่งั้น 400)
- `BranchEditPage.jsx` เหลือแค่โหลดข้อมูล (`useBranchForEdit` จาก `/superadmin/branches` รวมสาขาที่ปิด) + loading / error + ลองใหม่ / ไม่พบสาขา
- ลบ component เดิมที่ไม่ได้ใช้แล้ว: `BranchDetailsCard`, `BranchAmenitiesCard`, `BranchNearbyCard`, `BranchImagesCard` (ใน `pages/superadmin/BranchEdit/`) — `EditCard` และ `BranchEdit.css` ยังใช้อยู่
- พฤติกรรมที่**หายไป**จากหน้า superadmin (ตั้งใจ): ปุ่มบันทึกรวม/ยกเลิกท้ายหน้า, สรุปผลรายการ์ด, เตือนตอนปิดแท็บขณะแก้ค้าง · ช่องว่าง SPEC AC-40 "กดเมนู sidebar ตอนแก้ค้างแล้วการแก้หาย" จึงหมดไปด้วย
- ตรวจด้วย browser จริง: superadmin **20/20** (brn-002: ทุก request เขียนมี `branch_id=brn-002`, ค่าที่ไม่อยู่ในฟอร์มไม่หาย, อัปโหลด/ลบรูป, ไม่พบสาขา, error + ลองใหม่, 390/820px) + ชุด admin เดิม **52/52** · `npm test` 26/26, build/eslint สะอาด · ข้อมูลสาขาคืนค่าตรง baseline
- ⚠️ สคริปต์คืนข้อมูลของการเทส**ลบ activity log id 5 ไปโดยไม่ตั้งใจ** (การ login ของ superadmin เวลา 12:06 ซึ่งเป็นการใช้งานจริง) กู้คืนตรงตัวไม่ได้ · แก้สคริปต์ให้ลบเฉพาะ log ที่เกิดหลังเริ่มเทสแล้ว

## 2026-10-15 — หน้ารายละเอียดสาขาของ admin (FE-71–FE-76) เสร็จ
- ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
- **ใช้ของหน้า 09 ซ้ำ**: `buildUpdateBranchPayload` / `DETAIL_FIELDS` / `parseDetailsForm` / `groupNearbyForEdit` / `flattenNearbyGroups` / `validateImageFile`, ฟังก์ชันเขียนสาขา 5 ตัวใน `api/superadminApi.jsx` (ส่ง `branchId = undefined` → ไม่มี `branch_id` ใน query), `EditCard`/`EditToggle`, `BranchEdit.css`
- ย้ายข้อความโหมดอ่านของการ์ดรายละเอียดไปเป็น `branchDetailItems` ใน `utils/branchEdit.js` (ใช้ร่วม 2 หน้า) + เพิ่ม `cleanNearbyRows` (+2 เทส รวม 26/26)
- `hooks/useAdminBranch.js` — `GET /branches/{user.branch_id}` + `GET /amenities` (ไม่ยิงถ้าบัญชีไม่มี `branch_id`)
- `pages/admin/Branch/` — `AdminBranchPage`, `BranchModal`, `DetailsModal` (ภาพ 66), `AmenitiesModal` (ภาพ 67), `NearbyModal` (ภาพ 68), `ImagesCard` · route `/admin/branch` แทน placeholder
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **52 จุด ผ่านครบ 2 รอบติดกัน**: การ์ดทุกใบตรง curl (24 amenities ติ๊ก 14, nearby 12 แถว, รูป 15) · loading / 500 + ลองใหม่ / 404 / บัญชีไม่มีสาขา (ไม่ยิง request) · รายละเอียด: confirm ทิ้งการแก้, client กัน min>max และตึก<1, 422 จริงขึ้นใต้ช่อง, 403 จริงจาก `?branch_id=brn-002`, กดรัว PUT ครั้งเดียว, payload คงชื่อ/พิกัด/contract_fee/map_url/email เดิม · amenities: 409 → ข้อความ + draft อยู่ + โหลดสาขาใหม่ · nearby: client กันแถวไม่มีชื่อพร้อมเลขแถว, 422 จริง, แก้โรงพยาบาลแล้วหมวดอื่นยังครบเรียงเดิม · รูป: >5MB ถูกกัน, ไฟล์ปลอมได้ 400 จริง, อัปโหลด PNG จริง, 404 ลบรูป → โหลดใหม่ · ทุก request เขียนไม่มี `branch_id` · responsive 390/820/1440px · regression หน้าแก้ไขสาขาของ superadmin ยังใช้ได้
- ⚠️ รอบทดสอบแรก script เทสลบรูปเดิมของสาขาไป 1 รูปโดยไม่ตั้งใจ — คืนค่าจาก dump แล้ว และแก้ script ให้เล็งรูปจาก `src` ของรูปที่อัปโหลดเอง
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: dump `branches`/`branch_amenities`/`nearby_places`/`branch_images`/`assets` หลังคืนค่า**ตรงกับ baseline ทุกแถว**
- `npm test` ผ่าน (26/26), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้

## 2026-10-01 — หน้าจัดการสาขาของ superadmin (FE-40–FE-46) เสร็จ
- ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
- `api/client.jsx` รองรับ body เป็น `FormData` · `api/superadminApi.jsx` เพิ่ม 5 ฟังก์ชันเขียนสาขา (ส่ง `branch_id` ทาง query ทุกเส้น)
- `utils/branchEdit.js` (+ `branchEdit.test.js` 7 เทส) — `buildUpdateBranchPayload` merge จาก `Branch` เดิมกันข้อมูลที่ไม่มีในฟอร์มถูกล้าง, `parseDetailsForm` (กฎเดียวกับ backend), จัดกลุ่ม/รวม nearby ทุกหมวด, ตรวจไฟล์รูป
- `hooks/useAllBranches.js` (`useAllBranches`, `useBranchForEdit`) · `pages/superadmin/Branches/` (ภาพ 56) · `pages/superadmin/BranchEdit/` (ภาพ 57)
- 🔴 เจอจริงตอน E2E: ลำดับสาขาสลับหลังแก้ไข — หน้า superadmin เรียงซ้ำด้วย `created_at, id` แล้ว แต่หน้า Guest ยังสลับได้ (ดู backlog ฝั่ง backend 02-branch/001 B-M8)
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง 47 จุด: list/หน้าแก้ไขครบ loading/empty/error+ลองใหม่/success/not-found · 422 จริง · 409 amenities ขึ้นข้อความ + กู้คืนได้ · 400 ไฟล์ปลอม · อัปโหลด 201 / ลบ 204 · payload ไม่มี `cover_image_url` · nearby แก้หมวดเดียวส่งครบทุกหมวด · บันทึกหลายการ์ดแล้วการ์ดกลาง 500 → การ์ดแรกบันทึก การ์ดถัดไปไม่ถูกยิง · responsive 390/820/1440px
- **ข้อมูลจริงถูกคืนค่าหลังทดสอบ** (backup ก่อนเทส แล้ว PUT กลับ + ลบรูปทดสอบ) — `docker compose run --rm seed` ใช้คืนค่าสาขาไม่ได้เพราะ seed เป็น `ON CONFLICT DO NOTHING`
- `npm test` ผ่าน (9/9), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้
