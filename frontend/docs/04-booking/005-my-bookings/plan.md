# Plan: My bookings (หน้าเว็บ)

แผนเต็มก่อน implement อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md) (FE-86–FE-90) และ [001-create-booking/tasks/FRONTEND.md](../001-create-booking/tasks/FRONTEND.md) (FE-94–FE-96) · สรุปจากโค้ดจริง 2026-12-09

- route `/bookings` → `front-office/bookings/MyBookingsPage.jsx` (+ `MyBookingsPage.test.jsx`) · hook `hooks/useMyBookings.jsx`
- การ์ดใบจองใช้ร่วมกับ modal ของ admin: `components/booking/BookingCard.jsx` (ย้ายจาก `pages/admin` ใน FE-86)
- สถานะ "ปฏิเสธ": `utils/memberBookingStatus.js` — ใบ `pending_payment` ยิง `GET /bookings/{id}` เพิ่มเพื่อดู `latest_payment`
- อาคาร / ชั้น ของใบรายเดือน: ยิง `GET /rooms/{id}` ครั้งเดียวต่อห้อง
- หน้าแจ้งชำระ `/bookings/:bookingId/payment` → `front-office/booking/PaymentPage.jsx` (โค้ดอยู่กับหน้าจอง)
- layout + การ์ดโปรไฟล์ใช้ร่วมกับ `/profile` (`front-office/shared/`)
