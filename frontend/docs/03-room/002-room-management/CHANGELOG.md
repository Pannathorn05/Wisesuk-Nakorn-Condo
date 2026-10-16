# Changelog: Room management (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/03-room/002-room-management/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs และเพิ่ม AC-52
- FE-64–FE-70 ย้ายมาจาก `docs/Task-FE/13-admin-rooms.md`
- เพิ่ม AC-52 หน้าจัดการห้องของ admin สาขา (เขียนจากโค้ดจริง)

## 2026-10-15 — FE-64–FE-70 เสร็จ
- ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
- `api/adminApi.jsx` → `listAdminRooms`, `createRoom`, `updateRoom`, `updateRoomStatus`, `deleteRoom`, `uploadRoomImage` · `api/roomApi.jsx` → `listRoomTypes`
- `hooks/useAdminRooms.js` (`useAdminRooms`, `useBranchRoomTypes` — ประเภทห้องเฉพาะสาขาตัวเอง)
- `utils/roomAdmin.js` (+ `roomAdmin.test.js` 7 เทส รวม 24/24) — ราคา `฿x/ว|ด`, ตัวเลือกอาคาร, ค่าเริ่มฟอร์ม, ตรวจฟอร์มกติกาเดียวกับ backend, `buildCreateRoomPayload` และ **`buildSaveRoomPayload` (merge จาก Room เดิม: ส่ง `status`/`size_sqm`/`room_type_id` เสมอ ไม่ส่ง `image_url`/`amenity_ids`/`branch_id`)**
- `pages/admin/Rooms/` — `AdminRoomsPage` (dropdown กรองใช้ `FilterDropdown` เดิม + ตาราง 7 คอลัมน์ + `<select>` สถานะในแถว + `Pagination`), `RoomFormModal` (เพิ่ม/แก้ไข + dropzone รูปปก), `ConfirmDeleteRoomModal` · route `/admin/rooms` แทน placeholder
- 🔴 **เจอบั๊กจริงตอน E2E และแก้แล้ว**: เปลี่ยนสถานะห้องจาก dropdown ในแถว แล้วกด "แก้ไข" ห้องเดียวกัน → modal ได้ object ห้องชุดเก่า → PUT ส่ง `status` เก่ากลับไป **เขียนทับสถานะที่เพิ่งเปลี่ยน** (มีผู้เช่า → ว่าง) · แก้ให้ส่งสถานะล่าสุดในหน้าเข้า modal ด้วย และมีเทส E2E กันไว้แล้ว
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **67 จุด ผ่านครบ 2 รอบติดกัน** (คืนข้อมูลเป็น baseline ก่อนแต่ละรอบ): ตาราง 4 ห้องตรง curl ทุกช่อง, ไม่มี `branch_id`, ห้องสาขาอื่นไม่โผล่ · กรองรายวัน/รีโหลด/back/`?stay_type=x` · loading / error + ลองใหม่ / 400 + ล้างตัวกรอง / empty ทั้ง 2 แบบ / pagination · **สถานะ**: PATCH ครั้งเดียว, dropdown disabled ระหว่างยิง, แดชบอร์ดห้องว่างรายวัน −1, 404/403/422 คืนค่าเดิม + ภาษาคน · **เพิ่ม**: ค่าตั้งต้นจากสาขา, client กันฟอร์มว่าง, 422 เลขซ้ำ/ชั้น/ราคาขึ้นใต้ช่อง, 403 จาก `branch_id` สาขาอื่น, กดรัวสร้างห้องเดียว · **แก้ไข**: ห้องที่ "มีผู้เช่า" ยังเป็นมีผู้เช่าหลังบันทึก, `room_type_id`/`size_sqm`/`image_url` ไม่หาย, คำเตือนเปลี่ยนประเภท · **รูป**: PNG/JPEG/WEBP อัปโหลดจริงได้ `/files/ast-…`, ไฟล์ปลอมได้ 400 จริง, >5MB ถูกกัน, ไม่เลือกรูปแล้วรูปเดิมไม่หาย · **ลบ**: ยกเลิกไม่ยิง, 404/403, กดรัวลบครั้งเดียว, เพิ่มเลขเดิมซ้ำได้ 422 ตามที่ confirm เตือน · responsive 390/820/1440px รวม modal · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: dump `rooms`/`room_images`/`room_amenities` หลังคืนค่า**ตรงกับ baseline ทุกแถว** (ลบห้องทดสอบจริง ไม่ใช่ soft delete), assets = 0, activity log = 4, `rooms_id_seq` = 10
- `npm test` ผ่าน (24/24), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้
