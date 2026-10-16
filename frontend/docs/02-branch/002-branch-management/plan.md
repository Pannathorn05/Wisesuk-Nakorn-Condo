# Plan: Branch management (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ด (ตรวจ 2026-10-16) และบันทึกการทำงาน · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## โครงที่ใช้อยู่
- หน้ารายละเอียดสาขาใช้ `pages/admin/Branch/BranchDetailView.jsx` ร่วมกัน 2 บทบาท ตั้งแต่ 2026-10-15:
  - admin (`AdminBranchPage`) — `branchId = undefined` ไม่ส่ง `branch_id` · โหลดจาก `GET /branches/{user.branch_id}` + `GET /amenities` (`hooks/useAdminBranch.jsx`)
  - superadmin (`pages/superadmin/BranchEdit/BranchEditPage.jsx`) — ต้องส่ง `branch_id` ของสาขาที่เลือก · โหลดจาก `GET /superadmin/branches` (รวมสาขาที่ปิด) แล้วหาตาม id (`hooks/useAllBranches.jsx`)
- การ์ดอ่าน + หน้าต่างแก้ไขแยกต่อการ์ด (`DetailsModal`, `AmenitiesModal`, `NearbyModal`) · การ์ดรูปภาพอัปโหลดหรือลบทันที (`ImagesCard`)
- ฟังก์ชันเขียนสาขาอยู่ใน `api/superadminApi.jsx` ใช้ร่วมทั้งสองบทบาท
- `utils/branchEdit.jsx` (มีเทส): `DETAIL_FIELDS`, `branchDetailItems`, `parseDetailsForm`, `buildUpdateBranchPayload` (merge จาก Branch เดิมเพราะ PUT แทนที่ทั้งชุด), `groupNearbyForEdit`, `flattenNearbyGroups` (ส่งทุกหมวดเสมอ), `cleanNearbyRows`, `validateImageFile`

## ข้อจำกัด
- `BrowserRouter` ไม่ใช่ data router จึงกันการออกจากหน้าตอนแก้ค้างผ่านเมนูไม่ได้ — หลัง 2026-10-15 การแก้อยู่ในหน้าต่างเท่านั้น ข้อนี้จึงไม่กระทบแล้ว
- ไม่ทำรูปปกสาขา (`POST /admin/branch/cover`)
