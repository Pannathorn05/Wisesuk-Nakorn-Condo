# Backend: แก้ผู้ดูแล (T-14 – T-15)

ย้ายจาก `docs/Task-BE/01-account.md` เมื่อ 2026-10-16
ขอบเขตโค้ด: backend/internal/modules/account
อ้างอิง spec: AC-18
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
