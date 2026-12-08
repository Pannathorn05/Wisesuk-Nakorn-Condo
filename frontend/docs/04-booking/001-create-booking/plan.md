# Plan: Create booking (หน้าเว็บ)

แผนเต็มก่อน implement อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md) · สรุปจากโค้ดจริง 2026-12-09 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- route `/rooms/:roomId/book` → `front-office/booking/BookRoomPage.jsx` · `/bookings/:bookingId/payment` → `PaymentPage.jsx` (หน้าหลังเป็นของ 005-my-bookings แต่โค้ดอยู่โฟลเดอร์เดียวกัน)
- components: `BookingRoomCard`, `BookingPanel`, `BookingDialog`, `SlipUpload` · กฎฟอร์ม `utils/bookingForm.js`, `utils/paymentForm.js` (+ `booking.test.js`, `BookingFlow.test.jsx`)
- ปฏิทิน / chip ห้อง ย้ายไป `front-office/shared/` ใช้ร่วมกับหน้าค้นหา
- บัญชีโอนเงิน: `config/paymentAccount.js` อ่าน `REACT_APP_BANK_*` จาก `frontend/.env` · ไม่ได้ตั้ง → บอกให้ติดต่อสาขา
- `/rooms/:id` (หน้ารายละเอียดห้อง) ยังเป็น `ComingSoonPage` เก็บไว้ทำภายหลัง
