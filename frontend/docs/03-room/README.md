# 03 Room (หน้าเว็บ)

หน้าค้นหาห้องพักของลูกค้า และหน้าจัดการห้องของ admin · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/03-room](../../../backend/docs/03-room/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [001-room-search](001-room-search/) | `/rooms` | 34 | FE-14–FE-18 | เสร็จ (มีงานค้างใน backlog) |
| [002-room-management](002-room-management/) | `/admin/rooms` | 52 | FE-64–FE-70 | เสร็จ |

หน้ารายละเอียดห้องและจองห้อง (AC-45) อยู่ที่ 04-booking/001-create-booking — หน้าจอง `/rooms/:roomId/book` ทำแล้ว (FE-91–FE-93) · หน้ารายละเอียดห้อง `/rooms/:id` ยังเป็นหน้ากำลังพัฒนา

## ขอบเขตโค้ด
`src/front-office/rooms/` (ยกเว้น `RoomDetailPage.jsx`), `src/api/roomApi.jsx`, `src/api/adminApi.jsx` (ส่วนห้อง), `src/pages/admin/Rooms/`, `src/utils/roomAdmin.jsx`, `src/hooks/useAdminRooms.jsx`
