# Backlog: My bookings (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่

- ปุ่มยกเลิกใบรอชำระ + กล่องยืนยัน (AC-46) — API มีแล้ว `POST /bookings/{id}/cancel`
- หน้ารายละเอียดใบจอง `/bookings/:id` (AC-46) — ปลายทางของลิงก์ในแจ้งเตือน (F-M10 ที่ 01-user/006-notifications)
- ตรวจ FE-90 ในเบราว์เซอร์ + เทสกับใบจองจริงทุกสถานะ แล้วคืนค่า DB

## รอระบบหลังบ้าน
- แนบ `latest_payment` ให้ใบ `pending_payment` ใน `GET /bookings` (ตอนนี้ต้องยิงรายใบ)
- เพิ่ม `building` / `floor` ใน `Booking` (ตอนนี้ต้องยิง `GET /rooms/{id}`)
