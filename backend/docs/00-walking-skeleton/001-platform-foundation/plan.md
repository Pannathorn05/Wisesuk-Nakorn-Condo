# Plan: Platform foundation (ระบบหลังบ้าน)

ย้ายจาก `docs/PLAN.md` เมื่อ 2026-10-16 · แก้ข้อที่ไม่ตรงกับโค้ดเมื่อ 2026-10-16 (ดู [changes](changes/README.md))
ข้อ 4 (Schema ที่ SPEC บังคับ) ของต้นฉบับแยกไปอยู่ใน plan.md ของ feature เจ้าของ AC แต่ละข้อ เหลือที่นี่เฉพาะเรื่องเวลา (AC-22)
ข้อ 5 (Frontend) อยู่ที่ [frontend/docs](../../../../frontend/docs/00-walking-skeleton/001-platform-foundation/plan.md)

## 1. ขอบเขตและข้อสมมติ

- สร้าง REST API ให้ครบทุก AC แล้วต่อด้วย React frontend
- `docs/openapi.yaml` เป็นแหล่งความจริงเดียวของ contract (เขียนตามโค้ดจริง ณ 2026-09-24 · ช่องทางที่ยังไม่มีในโค้ดไม่อยู่ในไฟล์)
- frontend อยู่ในขอบเขต · ขอบเขตงานหน้าเว็บขยายทีละหน้าตาม `docs/c.md` ข้อ 5 (ดู changes ของ frontend/docs/00)

**ฐานข้อมูล**: ใช้ **PostgreSQL 16** engine เดียวทั้ง runtime และ test (1 database ต่อ 1 test) จุดที่ SPEC พึ่งพาความสามารถของ PostgreSQL โดยตรง:

| เรื่อง | วิธีที่ใช้ |
|---|---|
| ล็อกแถวห้อง (AC-8) | `SELECT ... FOR UPDATE` ใน transaction |
| รหัสจองรันเลข (AC-8) | `SEQUENCE` (`booking_code_seq`) |
| ยอดเงิน (AC-6) | `NUMERIC` |
| ห้ามเลขห้องซ้ำในสาขา (AC-19) | unique `(branch_id, room_number)` เต็มตาราง รวมห้องที่ลบแล้ว |

## 2. สถาปัตยกรรม Backend

```
HTTP → handler → service → repository → database
```

| ชั้น | รู้อะไร | ห้ามรู้ |
|---|---|---|
| handler | Gin, HTTP status, พาร์ส/ตรวจรูปแบบ input, แปลง typed error เป็น response | กฎธุรกิจ, SQL |
| service | กฎธุรกิจทั้งหมดใน SPEC, ขอบเขต transaction, สิทธิ์รายสาขา, ปล่อย typed error | Gin, HTTP status, SQL |
| repository | SQL ล้วน, map แถวเป็น struct | กฎธุรกิจ, HTTP |

- service คุยกับ repository ผ่าน interface ที่ service เป็นเจ้าของ
- transaction เปิด/ปิดที่ service ผ่าน TxManager ที่มีอยู่แล้ว ห้าม repo เปิดเอง
- สิทธิ์รายสาขา (AC-4) บังคับที่ service ทุกครั้ง โดยอ่าน `branch_id` **จากฐานข้อมูลตาม user ในทุกคำขอ** — JWT เก็บแค่ `user_id` + `role`
- โครงไฟล์คงตาม `AGENTS.md` (module ละ handler / service / repository / model / router)

## 3. Error handling

- service ปล่อย **typed error** ที่พกรหัสตาม SPEC: `validation_failed` (+ fields), `invalid_state`, `room_unavailable`, `not_found`, `forbidden`, `unauthorized`, `conflict`, `invalid_credentials`, `account_disabled`
- middleware ตัวเดียวแปลง typed error → HTTP status + body ตามรูปแบบใน SPEC ที่เดียวในระบบ ห้าม handler ประกอบ error เอง
- กฎ status ตาม AC-21: 400 = พาร์ส/ชนิด/query param ผิด · 422 = ค่าถูกชนิดแต่ผิดกติกาธุรกิจ · `fields` มีเฉพาะ `validation_failed`
- error ที่ไม่รู้จัก → 500 `internal_error` พร้อม log ฝั่งเซิร์ฟเวอร์ ไม่หลุด stack trace/SQL ออก response (AC-15)
- ข้อความผู้ใช้เป็นภาษาไทยทั้งหมด เก็บรวมที่เดียว รวมถึง error ระดับ router (404/405/body พัง)

## 4. เวลา

- เวลาเก็บเป็น UTC ตัดสินวันที่ด้วย Asia/Bangkok ที่ชั้น service (AC-22)

## 5. Frontend

ย้ายไป [frontend/docs](../../../../frontend/docs/00-walking-skeleton/001-platform-foundation/plan.md)

## 6. Testing

- `go test` + `net/http/httptest` ยิงผ่าน router จริงตั้งแต่ middleware ลงไป
- **1 database ต่อ 1 test** สร้างใหม่และล้างทิ้งเมื่อจบ ไม่แชร์ state ข้ามเทส รันขนานได้
- `t.TempDir()` เป็น `UPLOAD_DIR` ของแต่ละเทส — ไฟล์สลิปไม่ปนกันและถูกลบอัตโนมัติ (AC-9, AC-17)
- helper กลางตัวเดียวสำหรับ: ตั้ง app + ใส่ข้อมูลตั้งต้นขั้นต่ำ + ออก token ตามบทบาท
- **เทสที่ห้ามขาด** — AC ที่มีคำว่า "พร้อมกัน" ต้องรันด้วย goroutine จริง: AC-3 (refresh ซ้ำ), AC-8 (จองห้องเดียวกัน + 100 รหัสไม่ซ้ำ), AC-10 (approve ซ้อน), AC-11 (cancel ซ้อน)
- AC-2 (timing) และ AC-15 (parameterized query) แยกออกจาก suite ปกติ — ตัวแรกวัด median 50 ครั้ง ตัวหลังตรวจด้วย code review
- ทุก AC ต้องมีเทสอ้างถึงชัดเจน ตั้งชื่อเทสให้บอกได้ว่าปิด AC ข้อไหน

## 7. ลำดับงานเดิม (ทั้งระบบ)

ทำทีละ milestone ตาม AGENTS.md ข้อ 2 — จบแต่ละขั้นต้อง build ผ่าน เทสเขียว และ AC ที่ระบุปิดครบ

| # | งาน | ปิด AC |
|---|---|---|
| M0 | `docs/openapi.yaml` + โครง error กลาง + helper เทส + migration ตามข้อ 4 | 21 |
| M1 | สมัคร / เข้าสู่ระบบ / token / เปลี่ยนรหัสผ่าน | 1, 2, 3, 22 |
| M2 | middleware สิทธิ์ + ล็อกสาขา + ขอบเขตข้อมูลของ member | 4, 5 |
| M3 | สาขา, ห้อง, ค้นหาห้องว่าง, รูปภาพเป็น URL | 12, 14, 19 |
| M4 | สร้างการจองรายวัน/รายเดือน + กันจองซ้อน + รหัสจอง | 6, 7, 8 |
| M5 | แจ้งชำระเงิน + เสิร์ฟสลิปแบบตรวจสิทธิ์ | 9, 17 |
| M6 | อนุมัติ/ปฏิเสธ/ยกเลิก/นัดหมาย + แจ้งเตือน (หมดอายุอัตโนมัติตัดสินไม่ทำ 2026-10-16) | 10, 11, 16, 20 |
| M7 | activity log 29 action + แดชบอร์ด + จัดการบัญชีผู้ดูแล | 13, 18 |
| M8 | ความทนทาน: panic recovery, error ระดับ router, ข้อความไทยครบ | 15 |
| M9 | Frontend: API client เขียนเอง + wrapper + pages ตาม prototype | — |

## 8. เสร็จเมื่อไร

- `gofmt -l . && go build ./... && go vet ./...` ผ่านสะอาด
- ทุก AC ใน SPEC มีเทสที่ผ่าน และชี้ได้ว่าเทสไหนปิด AC ข้อไหน
- ทุก endpoint ตรงกับ `docs/openapi.yaml` และตารางใน `backend/README.md`
- ไม่มี SQL อยู่นอกชั้น repository และไม่มีการประกอบ error นอก middleware กลาง
- เงื่อนไขฝั่ง frontend ดู plan.md ใน frontend/docs
