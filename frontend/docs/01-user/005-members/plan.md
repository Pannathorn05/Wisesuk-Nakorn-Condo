# Plan: Members (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดที่ทำแล้ว 2026-10-15 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- API ผ่าน `api/adminApi.jsx` → `listMembers`, `listMemberBookings` · อาคาร/ชั้นจาก `listAdminRooms` (เพราะ `Booking` ไม่มี field นี้)
- `hooks/useAdminMembers.jsx` (`MEMBERS_PAGE_SIZE = 20`, `MEMBER_BOOKINGS_PAGE_SIZE = 10`): `useAdminMembers`, `useMemberBookings` (สะสมหน้าสำหรับ "โหลดเพิ่ม"), `useRoomLookup` (map `room_id` → อาคาร/ชั้น จาก `/admin/rooms` ครั้งเดียว พังแล้วคืน `{}` ไม่ทำให้ modal พัง)
- หน้า `pages/admin/Members/`: `AdminMembersPage` (ค้นหา + ตาราง + Pagination), `MemberBookingsModal` (การ์ดต่อใบจอง + `SlipModal` ของหน้าจัดการการจองซ้อนบน)
- หน้าอ่านอย่างเดียว ไม่มีการเขียนข้อมูล
