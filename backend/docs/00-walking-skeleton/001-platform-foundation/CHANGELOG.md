# Changelog: Platform foundation (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/TASKS.md` (ส่วน "เสร็จแล้ว") และ `docs/BUG-AUDIT-2026-10-15.md` · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/00-walking-skeleton/001-platform-foundation/CHANGELOG.md)

## 2026-12-15 — สลิปย้ายเข้าฐานข้อมูล ไม่ต้องใช้ volume
- สลิปเก็บในตาราง `payment_slips` แล้ว (ดู [04-booking/002-payment](../../04-booking/002-payment/CHANGELOG.md)) ไม่มีโค้ดไหนเขียนลง `UPLOAD_DIR` อีก · ข้อควรระวังเรื่อง mount `/app/uploads/slips` ของ 2026-12-08 ไม่จำเป็นแล้ว
- `/uploads/slips/...` ตอบ 404 เสมอ · ไฟล์สลิปตัวอย่าง 3 ไฟล์เอาออกจาก git แล้ว แต่ `.gitignore` ยังไม่กัน `backend/uploads/slips/` (T-72)

## 2026-12-08 — deploy บน Railway + Supabase: seed เกินเวลา และรูปเดโมไม่ขึ้น
- seed ล็อกเวลาไว้ 2 นาที แต่ Railway (สิงคโปร์) → Supabase (โตเกียว) ต้องส่งคำสั่งราว 1,500 ครั้ง ใช้ 2–3 นาที จึงล้มทุกครั้ง (`context deadline exceeded`) → เพิ่ม `-timeout` ค่าตั้งต้น 10 นาที (`cmd/seed/main.go` + เทส `flags_test.go`)
- `.dockerignore` เดิมกัน `uploads/` ทั้งโฟลเดอร์ image จึงไม่มีรูปเดโม ทั้งที่ seed เขียน URL ชี้ `/uploads/<slug>/` และ Dockerfile สร้าง `/app/uploads` ว่างไว้ ทำให้ `/app/seed` ล้มที่รูปปกห้อง → กันเฉพาะ `uploads/slips/` และ Dockerfile copy `uploads/` เข้า `/app/uploads/` · ตรวจแล้ว: image มีรูป 3 สาขา ไม่มีสลิป · seed ใน image ผ่าน · API เสิร์ฟรูปได้ 200
- ข้อควรระวัง: ห้าม mount volume ทับ `/app/uploads` ทั้งโฟลเดอร์ ถ้าจะเก็บสลิปให้รอด deploy ให้ mount `/app/uploads/slips`

## 2026-12-05 — seed ห้องพักประชาอุทิศ 45 เต็มสองตึก
- ประชาอุทิศ 45 จาก 4 ห้องตัวอย่างเป็น 173 ห้อง (`prachauthitRooms()` ใน `cmd/seed/rooms.go` + เทส `TestPrachauthitRooms`) · ห้อง 201, 302, 409, 511 เดิมอยู่ในชุดใหม่ราคาเดิม · 409 และ 511 ย้ายจากอาคาร 2 เป็นอาคาร 1 ตามลำดับเลขใหม่ · ห้อง 3,400 ได้เฟอร์นิเจอร์เพิ่ม
- เอาโค้ดที่ลบห้อง 210 และ 502 (ห้องตัวอย่างชุดเก่า) ออก เพราะสองเลขนี้เป็นห้องจริงในชุดใหม่ ถ้าไม่เอาออกจะถูกลบแล้วสร้างใหม่ทุกครั้งที่รัน seed
- description สาขาเพิ่มจอดรถฟรี มัดจำ 3 เดือน วันชำระค่าเช่า ระยะสัญญา และค่าน้ำไฟของรายวัน
- spec: แก้ห้องพักรวมจาก 316 เป็น 485 ห้อง พร้อมรายละเอียดประชาอุทิศ 45 (ดู [changes](changes/README.md))

## 2026-12-05 — seed ห้องพักเจริญกรุงเพลสเต็มตึก
- เจริญกรุงเพลสจาก 2 ห้องตัวอย่างเป็น 142 ห้อง (`charoenkrungRooms()` ใน `cmd/seed/rooms.go` + เทส `TestCharoenkrungRooms`) · ชั้น 2 รายวัน 13 ห้อง · ชั้น 3–8 รายเดือน 129 ห้อง · ห้อง 201 และ 301 เดิมกลืนเข้าชุดใหม่ (ได้ลิฟต์เพิ่มในรายการสิ่งอำนวยความสะดวกของห้อง)
- description สาขาเพิ่มตารางค่าเช่าตามระยะสัญญาและรายวันรวมน้ำไฟ
- spec: แก้ห้องพักรวมจาก 176 เป็น 316 ห้อง พร้อมรายละเอียดเจริญกรุงเพลส (ดู [changes](changes/README.md))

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
