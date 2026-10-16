# Plan: Staff management (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดที่ทำแล้ว 2026-09-22 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- API ผ่าน `api/superadminApi.jsx` (listStaff, listAllBranches, createStaff, updateStaff, deleteStaff)
- `hooks/useStaffList.js` ยิง staff + branches คู่กันด้วย `Promise.all` → loading/error/refetch ชุดเดียวคุมทั้งหน้า และคำนวณ "สาขาที่ยังว่าง"
- หน้า `pages/superadmin/Staff/`: `StaffPage` (ตาราง), `StaffFormModal` (ใช้ร่วมเพิ่ม/แก้), `ConfirmDeleteModal`
- เลือกสาขาเป็น radio สาขาเดียว เพราะระบบหลังบ้านบังคับหนึ่งสาขามีผู้ดูแลคนเดียว (AC-18) · แก้ superadmin ไม่ส่ง `branch_id`
