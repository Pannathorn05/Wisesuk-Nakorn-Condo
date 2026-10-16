# Plan: Create booking (หน้าเว็บ)

ยังไม่มีแผน — AC-45 ยังไม่แตก task · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

สิ่งที่มีอยู่แล้วให้ใช้ต่อ (ตรวจ 2026-10-16):
- API: `GET /rooms/{id}` (รายละเอียดห้อง + สิ่งอำนวยความสะดวก + แกลเลอรี), `POST /bookings`
- route `/rooms/:id` เป็น `front-office/rooms/RoomDetailPage.jsx` ที่แสดง `ComingSoonPage` · หน้าค้นหาห้องพาสมาชิกที่ล็อกอินแล้วมาที่นี่ (AC-34)
- กล่องชวนเข้าสู่ระบบ `front-office/rooms/components/GuestBookingModal.jsx` ใช้ซ้ำได้
