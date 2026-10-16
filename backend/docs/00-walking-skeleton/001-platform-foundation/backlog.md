# Backlog: Platform foundation (ระบบหลังบ้าน)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md` (เลข ID เดิม), `docs/TASKS.md` (เลข T เก่า) · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/00-walking-skeleton/001-platform-foundation/backlog.md)

## คุณภาพและ CI (จาก Phase 11 ใน TASKS.md เก่า ไม่ถูกยกมาใน Task-BE)
- quality gates บนเครื่อง: gofmt + go build + go vet + go test -race + golangci-lint + govulncheck + redocly lint ในสคริปต์เดียว (T-32 เก่า · ส่วน npm run build อยู่ใน backlog ฝั่ง frontend)
- CI ด้วย GitHub Actions: backend job + service container ของ PostgreSQL — ตรวจ 2026-10-16 ยังไม่มีโฟลเดอร์ `.github/` (T-33 เก่า · frontend job อยู่ใน backlog ฝั่ง frontend)
- cross-agent review ด้วย session ใหม่ เทียบ spec + openapi.yaml + โค้ดจริง (T-34 เก่า)

## ยังไม่เคยตรวจ (BUG-AUDIT ข้อ 8)
- ความทนต่อโหลด / การยิงพร้อมกันจำนวนมาก

## seed และข้อมูล
- ไม่มีข้อมูลตัวอย่างใบจอง/การชำระ/แจ้งเตือนให้เดโม → ควรมี seed ใบจองตัวอย่างแยก ไม่ปนกับ seed หลัก (BUG-AUDIT ข้อ 6 #13)
- seed รันซ้ำแล้วล้าง amenities/nearby ที่แอดมินแก้ไว้ (L8) — spec บันทึกเป็นพฤติกรรมปัจจุบัน ยังไม่ได้ตัดสินว่าต้องแก้ไหม

## เอกสาร
- L3 `backend/README.md` ยังมี `/auth/forgot-password`, อีเมล admin ชุดเก่า, สถานะจองที่ตัดไปแล้ว → T-76
- L2 / T-77 เขียนว่า PLAN.md ใช้ SQLite — ตรวจ 2026-10-16 PLAN.md ระบุ PostgreSQL 16 แล้ว ข้อนี้น่าจะปิดได้
