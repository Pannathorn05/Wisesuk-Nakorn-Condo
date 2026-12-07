# Plan: Dashboard (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` มีแค่ใน M7 (activity log + แดชบอร์ด + จัดการบัญชีผู้ดูแล) · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ช่องทาง: `GET /admin/dashboard` คืนสถิติรายสาขาและกิจกรรมล่าสุด 10 รายการในคำขอเดียว
- admin เห็นสาขาตัวเอง · super admin เห็นทุกสาขารวมสาขาที่ปิด · ยังเลือกดูสาขาเดียวไม่ได้ (ขัดกับ `backend/README.md` → T-70, T-71 หรือแก้ README ใน T-76)
- T-71 ให้แดชบอร์ดอ่านสาขาที่เลือกผ่านตัวกำหนดขอบเขตสาขากลาง (`internal/shared/access`)
