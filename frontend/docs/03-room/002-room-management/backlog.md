# Backlog: Room management (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/03-room/002-room-management/backlog.md)

- แกลเลอรีห้อง (หลายรูปต่อห้อง) ยังไม่มีหน้าจัดการ — API มีแล้ว (`POST /admin/rooms/{id}/images`, `/images/upload`, `DELETE /images/{id}`) แต่ไม่อยู่ใน prototype
- ถ้าระบบหลังบ้านทำ T-40, T-41 (กันเปลี่ยนประเภทการเข้าพักของห้องที่มีใบค้าง) ต้องเปลี่ยนคำเตือนในฟอร์มเป็นข้อความ error จากระบบหลังบ้าน และแก้ AC-52
- ถ้าระบบหลังบ้านทำ T-34, T-35 (ประเภทห้องต้องเป็นของสาขา) ช่องประเภทห้องได้ข้อความใต้ช่องแทนข้อผิดพลาดภายใน
- คอมเมนต์ใน `pages/admin/Rooms/` และ `utils/roomAdmin.jsx` ยังอ้าง `docs/task/frontend/13-admin-rooms.md` ที่ไม่มีอยู่จริง (BUG-AUDIT L1)
