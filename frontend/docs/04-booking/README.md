# 04 Booking (หน้าเว็บ)

หน้าที่เกี่ยวกับการจอง: จองห้อง การจองของฉัน และการจัดการการจองของ admin · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/04-booking](../../../backend/docs/04-booking/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [001-create-booking](001-create-booking/) | `/rooms/:id` รายละเอียดห้องและจอง | 45 | — | หน้ากำลังพัฒนา |
| [003-review-and-cancel](003-review-and-cancel/) | `/admin/bookings` | 49 | FE-57–FE-63 | เสร็จ แต่ยังไม่มีปุ่มยกเลิก (F-H2) |
| [005-my-bookings](005-my-bookings/) | `/bookings` การจองของฉัน แจ้งชำระ ยกเลิก | 46 | — | หน้ากำลังพัฒนา |

002-payment และ 004-booking-expiry มีแค่ฝั่งระบบหลังบ้าน · หน้าแจ้งชำระของสมาชิกอยู่ใน 005-my-bookings · หน้าดูสลิปของ admin อยู่ใน 003-review-and-cancel

## ขอบเขตโค้ด
`src/api/bookingApi.jsx`, `src/api/adminApi.jsx` (ส่วนการจอง), `src/pages/admin/Bookings/`, `src/utils/bookingFormat.jsx`, `src/components/admin/BookingStatus.css`, `src/front-office/rooms/RoomDetailPage.jsx` (หน้ากำลังพัฒนา), route `/bookings` ใน `src/routes/AppRoutes.jsx` (หน้ากำลังพัฒนา)
