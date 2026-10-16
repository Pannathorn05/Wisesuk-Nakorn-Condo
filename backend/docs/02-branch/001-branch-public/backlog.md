# Backlog: Branch public (ระบบหลังบ้าน)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md` (เลข ID เดิม)

- 🟠 B-M8 รายการสาขา `ORDER BY created_at` ไม่มีตัวตัดสินเสมอ (ทุกสาขา seed ใน transaction เดียว เวลาเท่ากัน) → ลำดับสาขาบนหน้า Guest สลับไปมาหลังแก้สาขา · แนะนำ `ORDER BY created_at, id` (ตรวจ 2026-10-16 `branch/repository.go:37` ยังไม่แก้)
- ข้อมูลสาขาในฐานข้อมูล dev ยังว่าง (ข้อ 6): `latitude/longitude` NULL ทั้ง 3 สาขา · `map_url` ว่างทั้ง 3 · `cover_image_url` ว่างทั้ง 3 · `description` ว่าง 2/3 · `email` ว่างทั้ง 3 · `deposit`, `advance_payment` เป็น 0 ทั้ง 3 — หน้าเว็บจึงต้องเดาหรือเขียนค่าตายตัวแทน (ดู backlog ฝั่ง frontend)
- B-M13 ห้อง `maintenance`/`occupied` ยังเปิดหน้ารายละเอียดสาธารณะได้ → ยอมรับความเสี่ยง 2026-10-16 (T-44 ปิด)
