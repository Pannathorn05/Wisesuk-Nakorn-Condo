# Plan: My bookings (หน้าเว็บ)

ยังไม่มีแผน — AC-46 ยังไม่แตก task · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

สิ่งที่มีอยู่แล้วให้ใช้ต่อ (ตรวจ 2026-10-16):
- API: `GET /bookings`, `GET /bookings/{id}`, `POST /bookings/{id}/payment`, `POST /bookings/{id}/cancel`
- route `/bookings` เป็น `ComingSoonPage` ครอบ `RequireRole roles={["member"]}` · เมนูผู้ใช้ใน header ลิงก์มาที่นี่แล้ว (01-user/002-authentication)
- `utils/bookingFormat.jsx` (สถานะ ประเภท วันที่ ราคา เวลาไทย) และ `SlipModal` จากหน้าแอดมิน ใช้ซ้ำได้
- แจ้งเตือนมี `link` ไป `/bookings/bkg-xxx` รอหน้านี้อยู่ (01-user/006-notifications)
