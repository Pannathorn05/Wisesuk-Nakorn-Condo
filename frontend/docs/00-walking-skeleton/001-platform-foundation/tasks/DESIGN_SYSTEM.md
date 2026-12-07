# Design system: component กลางของหน้าเว็บ

ยังไม่มี task ที่เปิดอยู่ · ไฟล์นี้เป็นรายการของกลางที่หน้าเว็บทุกหน้าใช้ร่วม รวบรวมจาก "สถานะการ implement" ใน `docs/Task-FE/README.md` และตรวจกับโค้ดเมื่อ 2026-10-16
ใช้ของที่มีอยู่ก่อนสร้างใหม่ · ถ้าจะสร้าง component กลางใหม่ให้แตกเป็น task แล้วเพิ่มในรายการนี้

## สถานะการโหลด (AC-42) — `frontend/src/components/common/`
- `Skeleton.jsx` — โครงร่างสีเทาตอนกำลังโหลด
- `EmptyState.jsx` — ไม่มีข้อมูล
- `ErrorState.jsx` — ข้อความผิดพลาดพร้อมปุ่มลองใหม่

## ส่วนประกอบทั่วไป — `frontend/src/components/common/`
- `ImageWithFallback.jsx` — รูปที่โหลดไม่ได้แสดงไอคอนอาคารแทน
- `CarouselDots.jsx` — จุดของสไลด์ จำกัด 7 จุดแบบหน้าต่างเลื่อน
- `Pagination.jsx` — ตัวแบ่งหน้า (หน้าค้นหาห้อง, Activity Log, หน้าแอดมิน)
- `FilterDropdown.jsx` — dropdown ตัวกรอง ย้ายมาจาก `components/room-search/` เมื่อ 2026-10-16 เพราะหน้าจัดการห้องและ Activity Log ใช้ด้วย

## ไอคอน — `frontend/src/components/icons/`
- `index.jsx` — ไอคอนทั้งระบบ
- `amenityIconMap.jsx` — แมป `icon` ของสิ่งอำนวยความสะดวกจาก `GET /api/v1/amenities` เป็นไอคอน + fallback

## ฟอร์มเข้าสู่ระบบ — `frontend/src/components/auth/`
- `AuthCard.jsx`, `AuthInput.jsx` (มีปุ่มแสดง/ซ่อนรหัสผ่าน) — ใช้ร่วมทั้งหน้าสมาชิกและหน้าผู้ดูแล

## หลังบ้าน — `frontend/src/components/admin/`
- `StatTile.jsx` — การ์ดตัวเลขสถิติ ใช้ร่วมแดชบอร์ด superadmin และ admin
- `BookingStatus.css` — badge สถานะการจอง ใช้ร่วมแดชบอร์ดและหน้าจัดการการจอง
