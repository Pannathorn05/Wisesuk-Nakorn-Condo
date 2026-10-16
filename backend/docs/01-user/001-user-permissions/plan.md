# Plan: User permissions (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 2 เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- สิทธิ์รายสาขา (AC-4) บังคับที่ service ทุกครั้ง โดยอ่าน `branch_id` **จากฐานข้อมูลตาม user ในทุกคำขอ** — JWT เก็บแค่ `user_id` + `role`
- ตัวตรวจสิทธิ์รายสาขาอยู่ที่ `internal/shared/access` (เทส `access_test.go`) · T-06 จะย้ายตัวแปลงผลข้ามสาขาจาก `booking/service.go` มาไว้ที่นี่
