# 04 Booking (หน้าเว็บ)

หน้าที่เกี่ยวกับการจอง: จองห้อง การจองของฉัน และการจัดการการจองของ admin · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/04-booking](../../../backend/docs/04-booking/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [001-create-booking](001-create-booking/) | `/rooms/:roomId/book` จองห้อง · `/rooms/:id` รายละเอียดห้อง | 45 | FE-91–FE-97 | หน้าจองเสร็จ (ยังไม่ตรวจในเบราว์เซอร์) · หน้ารายละเอียดห้องยังไม่ทำ |
| [003-review-and-cancel](003-review-and-cancel/) | `/admin/bookings` | 49 | FE-57–FE-63 | เสร็จ แต่ยังไม่มีปุ่มยกเลิก (F-H2) |
| [005-my-bookings](005-my-bookings/) | `/bookings` การจองของฉัน · `/bookings/:id/payment` แจ้งชำระ | 46 | FE-86–FE-90, FE-94–FE-96 | เสร็จ (ยังไม่ตรวจในเบราว์เซอร์) · ยังไม่มีปุ่มยกเลิก |

002-payment และ 004-booking-expiry มีแค่ฝั่งระบบหลังบ้าน · หน้าแจ้งชำระของสมาชิกอยู่ใน 005-my-bookings (รายละเอียด task FE-94–FE-96 อยู่ใน 001-create-booking) · หน้าดูสลิปของ admin อยู่ใน 003-review-and-cancel

## ขอบเขตโค้ด
`src/api/bookingApi.jsx`, `src/api/adminApi.jsx` (ส่วนการจอง), `src/pages/admin/Bookings/`, `src/utils/bookingFormat.jsx`, `src/components/admin/BookingStatus.css`, `src/front-office/rooms/RoomDetailPage.jsx` (หน้ากำลังพัฒนา), `src/front-office/booking/` (จอง + แจ้งชำระ), `src/front-office/bookings/` (การจองของฉัน), `src/components/booking/BookingCard.jsx`, `src/config/paymentAccount.js`
