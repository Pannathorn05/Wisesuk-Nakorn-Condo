# Plan: Members (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- รายชื่อสมาชิกอยู่ใน `internal/modules/account` · ประวัติการจองรายคนและรายการจองของแอดมินอยู่ใน `internal/modules/booking` (เทสของ T-64 จึงอยู่ที่ `booking/list_test.go`)
- รายชื่อสมาชิกเห็นทั้งระบบเพราะสมาชิกไม่ผูกสาขา (AC-4) · ประวัติการจองรายคนกรองตามสาขาของ admin
