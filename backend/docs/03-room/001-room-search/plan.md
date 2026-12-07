# Plan: Room search (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ช่องทาง: `GET /rooms/search` (สาธารณะ) ตัวกรองตาม `backend/README.md`: `branch_id`, `room_type_id`, `stay_type`, `check_in`/`check_out` (รายวัน), `move_in_date` (รายเดือน), ช่วงราคา, `page`, `page_size`
- ผลค้นหาแนบสิ่งอำนวยความสะดวกของแต่ละห้องด้วย query เดียว (ไม่ใช่ทีละห้อง) — `room/service.go` `attachAmenities`, `room/repository.go` `ListAmenitiesForRooms`
- T-43 ต้องทำให้เงื่อนไขใบรายเดือนในการค้นหาตรงกับตอนจอง (AC-8 ที่ 04-booking/001-create-booking)
