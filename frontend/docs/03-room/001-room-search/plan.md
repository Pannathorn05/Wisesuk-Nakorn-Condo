# Plan: Room search (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ด ตรวจ 2026-10-16 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- หน้า `front-office/rooms/RoomsPage.jsx` · ค้นผ่าน `front-office/rooms/hooks/useRoomSearch.jsx` → `GET /rooms/search`
- ตัวกรอง (`components/FilterBar.jsx`): สาขาจาก `GET /branches` · ประเภทการเข้าพัก ทุกประเภท / รายวัน / รายเดือน (คือ `stay_type` ไม่ใช่ประเภทห้อง) · วันที่ (`DateFilterDropdown.jsx`):
  - รายวัน → เลือกช่วงวันเข้า–ออก ส่ง `check_in`, `check_out`
  - รายเดือน → เลือกวันเดียว ส่ง `move_in_date`
  - ยังไม่เลือกประเภท → ปิดตัวกรองวันที่
- ป้ายบนการ์ด (`utils/roomChips.jsx`): ประเภทห้อง → ขนาดห้อง → สิ่งอำนวยความสะดวกของห้อง (`room.amenities` จากผลค้นหา)
- กดจอง (`components/GuestBookingModal.jsx`): ยังไม่ล็อกอิน → กล่องชวนเข้าสู่ระบบ · ล็อกอินแล้ว → `/rooms/:id` (หน้ากำลังพัฒนา)
- แผนเดิมใน FE-14 ใช้ปฏิทินวันเดียวและไม่ส่ง `check_out` — โค้ดเปลี่ยนเป็นช่วงวันภายหลัง (ไม่มีบันทึกวันที่)
