# Plan: Branch public (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ช่องทางสาธารณะ: `GET /branches`, `GET /branches/{id}` (รับทั้งรหัสและชื่อย่อ), `GET /amenities`, `GET /room-types`, `GET /rooms/{id}` — ตารางเต็มอยู่ใน `backend/README.md`
- รายละเอียดห้องสาธารณะอยู่ใน `internal/modules/room` แต่ AC-27 เป็นของ feature นี้ (T-44 จึงอยู่ที่นี่)
