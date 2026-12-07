# Plan: Room management (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ด ตรวจ 2026-10-16 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- หน้า `pages/admin/Rooms/`: `AdminRoomsPage` (ตัวกรอง ตาราง สถานะในแถว), `RoomFormModal` (เพิ่มและแก้ไข), `ConfirmDeleteRoomModal`
- API ผ่าน `api/adminApi.jsx`: `listAdminRooms`, `createRoom`, `updateRoom`, `updateRoomStatus`, `deleteRoom`, `uploadRoomImage` · ประเภทห้องจาก `api/roomApi.jsx` `listRoomTypes`
- `hooks/useAdminRooms.jsx` (`ADMIN_ROOMS_PAGE_SIZE = 20`, `useBranchRoomTypes`) · ค่าตั้งต้นของฟอร์มจาก `hooks/useBranchDetail.jsx`
- `utils/roomAdmin.jsx` (มีเทส): `formatRoomPrice`, `buildingOptions`, `roomToForm`, `parseRoomForm`, `buildCreateRoomPayload`, `buildSaveRoomPayload` — PUT แทนที่ทั้งชุด จึงส่ง `status` และ `size_sqm` เดิมเสมอ ไม่ส่ง `image_url`, `amenity_ids`, `branch_id`
- ไม่ทำแกลเลอรีห้อง (`/images`, `/images/upload`) — มีแค่รูปปกห้องเดียว
