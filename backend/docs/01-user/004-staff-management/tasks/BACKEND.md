# Backend: แก้ผู้ดูแล (T-14 – T-15, T-78 – T-79)

T-14 – T-15 ย้ายจาก `docs/Task-BE/01-account.md` เมื่อ 2026-10-16 · T-78 – T-79 เพิ่ม 2026-10-22
ขอบเขตโค้ด: backend/internal/modules/account · backend/internal/database/migrations
อ้างอิง spec: AC-18, AC-53
เทสที่มีแล้ว: staff_test.go

---

T-14 · Test: ย้ายผู้ดูแลไปสาขาที่ไม่มีจริง (AC-18 ข้อ [ช่องว่าง])
- TC: super admin แก้ admin ให้ย้ายไปสาขาที่ไม่มีจริง → "ไม่พบสาขาที่เลือก" (ตอนนี้เกิดข้อผิดพลาดภายในระบบ)
- ขึ้นกับ: —
- DoD: TEST(modules/account, TestUpdateStaffUnknownBranch) แดง

T-15 · Implement: ตรวจว่าสาขามีจริงตอนแก้ผู้ดูแล
- ทำ: การแก้ผู้ดูแลตรวจสาขาแบบเดียวกับตอนเพิ่ม (เฉพาะเป้าหมายที่เป็น admin)
- ขึ้นกับ: T-14
- DoD: T-14 เขียว · staff_test.go ยังเขียว · ลบกรณีข้อผิดพลาดภายในระบบออกจาก openapi · ตัดป้ายใน spec AC-18 · CHECK สะอาด

T-78 · Test: ปลดสาขาและแทนที่ผู้ดูแลเดิม (AC-53)
- TC: แก้ admin โดยไม่ส่ง branch_id → ไม่มีสาขา ยังอยู่ใน ListStaff และ refresh token เดิมใช้ไม่ได้
- TC: admin ไม่มีสาขาล็อกอินด้วยรหัสที่ถูก → 403 account_disabled · หมุน refresh token → 401 · CurrentIdentity ได้ BranchID nil (middleware ตอบ 401)
- TC: สร้าง/ย้ายลงสาขาที่มีคนดูแล ไม่ส่งธง → 422 `branch_id` และข้อความมีชื่อผู้ดูแลเดิม
- TC: สร้าง/ย้ายลงสาขาที่มีคนดูแล ส่ง `replace_current_admin` → คนเดิมไม่มีสาขา (refresh token ใช้ไม่ได้) คนใหม่ได้สาขา
- TC: ส่งธงไปที่สาขาว่าง หรือสาขาที่ตัวเองดูแลอยู่ → สำเร็จเหมือนไม่ส่งธง
- TC: activity log มีสาขาเดิม/ใหม่ใน `admin.update` และมีรายการ `admin.unassign` ของผู้ดูแลเดิม
- TC: DB ยอมรับ admin ที่ branch_id เป็น NULL · ปฏิเสธ member/superadmin ที่มีสาขา
- ขึ้นกับ: —
- DoD: TEST(modules/account, 'Unassign|ReplaceCurrentAdmin|WithoutBranch|NonAdmin|NamesCurrentAdmin') แดง · เทสเดิมใน staff_test.go ไม่ถูกแก้ · เทสอยู่ที่ `staff_unassign_test.go`

T-79 · Implement: admin ไม่มีสาขาได้ + replace_current_admin
- ทำ: migration `0009_admin_unassigned.sql` (ลบ CHECK `admin_requires_branch` ใส่ `users_branch_only_for_admin`: `role = 'admin' OR branch_id IS NULL`) · repository: ล็อกและปลด admin ปัจจุบันของสาขา · service: CreateAdmin/UpdateAdmin รับธง ปลดและใส่ใน TxManager เดียว เพิกถอน refresh token ของคนที่ถูกปลด · Login ตอบ 403 และ Refresh ตอบ 401 เมื่อ admin ไม่มีสาขา · บันทึก activity log
- ขึ้นกับ: T-78
- DoD: T-78 เขียว · ALL เขียว · CHECK สะอาด · ติ๊ก AC-53 ใน spec · บันทึก CHANGELOG
