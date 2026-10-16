# Backlog: Platform foundation (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md` (เลข ID เดิม), `docs/Task-FE/01-homepage.md` (งานค้าง), `docs/TASKS.md` (เลข T เก่า) · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/00-walking-skeleton/001-platform-foundation/backlog.md)

## โค้ด
- 🔴 Footer คอลัมน์ "ติดต่อเรา" ตอน error ไม่แสดงอะไรเลย ควรมีข้อความ/ปุ่มลองใหม่ (หรืออ้างไปที่ error ของคอลัมน์สาขา) — งานค้าง FE-01
- `GET /branches` ถูกยิง 2 ครั้งต่อการเปิดหน้าแรก (dev 4 ครั้งเพราะ StrictMode) เพราะ HomePage กับ Footer เรียก `useBranches()` แยกกัน → ยก state ขึ้น `GuestLayout` หรือ cache ใน hook
- ต่อ refresh token อัตโนมัติเมื่อ 401 ยังไม่มี → เป็นงานของ AC-43 (F-H1 ที่ 01-user/002-authentication)

## คุณภาพและ CI (จาก Phase 11 ใน TASKS.md เก่า)
- `npm run build` อยู่ในสคริปต์ quality gates เดียวกับฝั่ง backend (T-32 เก่า)
- CI ด้วย GitHub Actions: frontend job — ตรวจ 2026-10-16 ยังไม่มีโฟลเดอร์ `.github/` (T-33 เก่า)
- `npm audit` ยังไม่เคยรันสำเร็จ (BUG-AUDIT ข้อ 8)

## ยังไม่เคยตรวจ (BUG-AUDIT ข้อ 8)
- หน้า Guest บนอุปกรณ์มือถือจริง (ตรวจแค่ viewport จำลอง)

## เอกสาร
- L1 คอมเมนต์ในโค้ดและเอกสาร 60 ไฟล์อ้าง `docs/task/frontend/...` ที่ไม่มีอยู่จริง (หลังย้ายเอกสารรอบนี้ ปลายทางที่ถูกจะเป็น `frontend/docs/...`)
