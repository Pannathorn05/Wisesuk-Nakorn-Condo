# Backlog: Activity log (ระบบหลังบ้าน)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md`

- ห้อง: `room.update` ยังไม่เก็บ changes ของ `amenity_ids` (สิ่งอำนวยความสะดวกรายห้อง) — เก็บแค่ฟิลด์ของห้อง
- `activity_logs` ยังแก้/ลบแถวได้จาก app (ไม่มี trigger หรือ REVOKE กันไว้) — เสนอไว้แต่อยู่นอกขอบเขต A–D
