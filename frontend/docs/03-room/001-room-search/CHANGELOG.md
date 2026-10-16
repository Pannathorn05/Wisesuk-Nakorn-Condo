# Changelog: Room search (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/03-room/001-room-search/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-34 และ FE-14–FE-18 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-FE/03-room-search.md`
- ตรวจโค้ดพบ 2 อย่างที่เปลี่ยนจากแผนเดิมโดยไม่มีบันทึกวันที่: ตัวกรองวันที่ของรายวันเลือกเป็นช่วง check_in–check_out และปิดใช้งานเมื่อยังไม่เลือกประเภท · ป้ายบนการ์ดใช้สิ่งอำนวยความสะดวกของห้องแทนของสาขา

## 2026-08-15 — FE-14–FE-18 เสร็จ
- `src/components/room-search/` (FilterDropdown, BranchFilterDropdown, SelectFilterDropdown, DateFilterDropdown, FilterBar, RoomResultCard, GuestBookingModal), `src/components/common/Pagination.jsx`
- `src/hooks/useRoomSearch.js`, `src/utils/roomChips.js`, `src/utils/calendar.js` — mapping วันที่/chip ตามกฎใน Gap ของ `03-room-search.md` (ปฏิทินวันเดียว → ส่งเป็น check_in ตอน daily / move_in_date ตอน monthly เท่านั้น, chip ใช้แค่ field จริงที่มี + join amenities จากสาขา)
- เชื่อมจริง: `GET /api/v1/rooms/search` (filter branch/stay_type/วันที่ + pagination), `GET /api/v1/branches` (join amenities + สร้าง filter สาขา)
- Modal ข้อจำกัด Guest (`GuestBookingModal`) ทำงานตาม docs/c.md ข้อ 19 — ยังไม่ login กด "จองเลย" เห็น modal, login แล้วพาไป `/rooms/:roomID` (placeholder ใหม่ ยังไม่แตก task)
- ตรวจแล้ว: `npm test` ผ่าน, `npm run build` compile สำเร็จไม่มี warning, ตรวจ dropdown/modal ทั้ง 3 ตัวด้วย screenshot จริง (คลิกจริงผ่าน CDP ไม่ใช่แค่ดู CSS) ทั้ง desktop และ mobile (390px), backend ไม่ถูกแก้
- หมายเหตุตอนย้าย: ไฟล์ย้ายไป `front-office/rooms/` เมื่อ 2026-10-16 · `FilterDropdown` ย้ายไป `components/common/`
