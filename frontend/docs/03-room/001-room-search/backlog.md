# Backlog: Room search (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md` (เลข ID เดิม) · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/03-room/001-room-search/backlog.md)

- F-M7 / AC-34 [ช่องว่าง] เลือกวันออกเท่ากับวันเข้าได้แล้วได้ error จากระบบหลังบ้าน — ตรวจโค้ด 2026-10-16: `DateFilterDropdown.jsx` รับคลิกที่สองเมื่อ `key >= from` จึงยังเลือกวันเดียวกันได้ · แนะนำเปลี่ยนเป็น `key > from`
- คอมเมนต์ใน `DateFilterDropdown.jsx` ยังอ้าง `docs/task/frontend/03-room-search.md` ที่ไม่มีอยู่จริง (BUG-AUDIT L1)
