# Plan: Review and cancel (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดที่ทำแล้ว 2026-10-14 (ตรวจไฟล์ 2026-10-16) · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- หน้า `pages/admin/Bookings/`: `AdminBookingsPage` (แถบกรองสถานะ 5 แท็บและประเภท + ตาราง 9 คอลัมน์ + Pagination), `SlipModal` (ดูสลิปจาก `latest_payment.slip_url` ใช้ซ้ำในหน้าสมาชิก), `ManageBookingModal` (รายละเอียด + อนุมัติ / ปฏิเสธ / นัดทำสัญญา)
- API: `api/adminApi.jsx` → `listAdminBookings`, `approveBooking`, `rejectBooking`, `setBookingAppointment` · `api/bookingApi.jsx` → `getBooking`
- hooks: `useAdminBookings.jsx` (`page_size` 20, ไม่ส่ง `branch_id`), `useBookingDetail.jsx`
- `utils/bookingFormat.jsx` (มีเทส): สถานะ 4 ค่า, ประเภท, วันที่ `DD-MM-YYYY` ตามเวลาไทย, ราคา `฿`, แปลงช่อง `datetime-local` ไป-กลับ (ส่ง RFC3339 `+07:00`), สถานะการแจ้งชำระ
- 409 (สถานะทำรายการไม่ได้) → โหลดใบนั้นและตารางใหม่
- ⚠ ยังไม่มีปุ่มยกเลิก ทั้งที่ `POST /bookings/{id}/cancel` ให้ admin สาขาตัวเองยกเลิกได้ทุกสถานะ (AC-11) — ดู backlog F-H2
- ⚠ เมื่อระบบหลังบ้านทำ T-51, T-52 (ดูสลิปแบบตรวจสิทธิ์) ต้องเปลี่ยน `SlipModal` จาก `slip_url` สาธารณะไปใช้ช่องทางใหม่ที่ต้องแนบการล็อกอิน
