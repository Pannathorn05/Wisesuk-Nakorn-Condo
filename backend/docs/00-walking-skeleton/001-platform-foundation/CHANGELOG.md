# Changelog: Platform foundation (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/TASKS.md` (ส่วน "เสร็จแล้ว") และ `docs/BUG-AUDIT-2026-10-15.md` · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/00-walking-skeleton/001-platform-foundation/CHANGELOG.md)

## 2026-10-16 — seed ห้องพักบางแคเต็มตึก
- บางแคจาก 3 ห้องตัวอย่างเป็น 170 ห้อง ชั้น 2–8 (`cmd/seed/rooms.go` + เทส `rooms_test.go`) · ห้อง 303 เปลี่ยนจาก 4,500 บาท 46 ตร.ม. เป็น 3,500 บาท 30 ตร.ม. ตามช่วงชั้น
- spec: แก้ "ห้องตัวอย่าง 9 ห้อง" เป็น 176 ห้อง พร้อมรายละเอียดบางแค

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- แยก `docs/SPEC.md`, `docs/PLAN.md`, `docs/Task-BE/` เป็นโฟลเดอร์ตาม feature เริ่มจากกลุ่มนี้ · ส่วนหน้าเว็บแยกไป `frontend/docs/` (ดู [changes](changes/README.md))

## 2026-10-15 — ตรวจบั๊กทั้งระบบ (รายงานอย่างเดียว ไม่แก้โค้ด)
- `go build` / `go vet` / `go test ./...` ผ่านทั้งหมด (17 package มีเทส)
- CORS: origin แปลกปลอมได้ 403 · `localhost:3000` ได้ header ถูกต้อง
- เส้น `/panic` ที่เจอใน route list อยู่ในไฟล์เทสเท่านั้น ไม่ได้เปิดใน production
- เทสใช้ database ชั่วคราวแยก ไม่แตะ DB dev
- ข้อที่ยังค้างของ feature นี้ย้ายไปไว้ใน [backlog](backlog.md)

## ไม่ระบุวัน — ฐานระบบหลังบ้าน (จากส่วน "เสร็จแล้ว" ใน docs/TASKS.md)
- `docs/openapi.yaml` ครบ 39 path / 45 operation ตรง API Contract
- error envelope + 12 code + middleware แปลง error จุดเดียว (AC-21) พร้อมเทส 8 ตัว — ปัจจุบัน spec AC-21 มี 13 รหัส
- `internal/timex` ตัดสินวันที่ด้วย Asia/Bangkok เสมอ (AC-22) พร้อมเทส 10 ตัว
- โครงเทส 1 test = 1 database + `UPLOAD_DIR` แยก รันขนานได้ อ่าน `.env` เองเมื่อไม่ได้ตั้ง env
- 5 module (account, branch, room, booking, reporting) และ endpoint ครบทุกเส้น
