# เอกสารสเปกและงานของระบบหลังบ้าน แยกตาม feature

ระบบจองห้องพักวิเศษสุขนครคอนโด · รายละเอียดระดับ API อยู่ใน `docs/openapi.yaml` · สถาปัตยกรรมและตาราง endpoint อยู่ใน `backend/README.md`
ฝั่งหน้าเว็บอยู่ที่ [`frontend/docs/`](../../frontend/docs/README.md) ใช้โครงและชื่อกลุ่มเดียวกัน · ไฟล์นี้เป็นเจ้าของส่วนที่ใช้ร่วมทั้งสองฝั่ง (กติกาของเอกสาร ผู้ใช้ สิ่งที่ระบบยังไม่มี)

> **ย้ายจาก `docs/` ครบแล้ว** (2026-10-16) — โฟลเดอร์นี้กับ `frontend/docs/` คือแหล่งความจริงของ spec, plan และ task · ไฟล์เดิม (`docs/SPEC.md`, `docs/PLAN.md`, `docs/TASKS.md`, `docs/Task-BE/`, `docs/Task-FE/`, `docs/BUG-AUDIT-2026-10-15.md`) เก็บไว้เป็นต้นฉบับอ้างอิงเท่านั้น ไม่อัปเดตแล้ว · `docs/openapi.yaml` ยังเป็นแหล่งความจริงของ API contract
> spec ในโฟลเดอร์นี้แก้ให้ตรงกับโค้ดจริงเมื่อ 2026-10-16 จึงอาจต่างจาก `docs/SPEC.md`

## โครง

```
backend/docs/                     (frontend/docs/ ใช้โครงเดียวกัน)
├── README.md                     ← ไฟล์นี้: สารบัญ กติกากลาง และแผนที่ AC → โฟลเดอร์
└── <NN-กลุ่ม>/
    ├── README.md                 ← กลุ่มนี้คืออะไร มี feature อะไรบ้าง
    └── <NNN-feature>/
        ├── spec.md               ← AC ของ feature
        ├── plan.md               ← แผนเทคนิคเฉพาะ feature (schema, constraint, การออกแบบ)
        ├── tasks.md              ← รายการ task + สถานะ + ลำดับ
        ├── tasks/<ชั้น>.md       ← รายละเอียด task แยกตามชั้น (BACKEND, DELIVERY, ...)
        ├── changes/README.md     ← เรื่องที่ human ตัดสินแล้ว และการเปลี่ยนขอบเขต
        ├── CHANGELOG.md          ← ทำอะไรเสร็จเมื่อไร ตรวจอะไรไปแล้ว
        └── backlog.md            ← ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task
```

## กติกาของเอกสาร (ใช้ทั้งสองฝั่ง)
- เลข AC-1…AC-49, T-xx (backend) และ FE-xx (frontend) **คงเลขเดิม** เพราะ `docs/openapi.yaml` ชื่อเทส และคอมเมนต์ในโค้ดอ้างอยู่
- AC ข้อหนึ่งมีเจ้าของโฟลเดอร์เดียว · AC ระบบหลังบ้าน (AC-1–AC-29) อยู่ใน backend/docs · AC หน้าเว็บ (AC-30 ขึ้นไป) อยู่ใน frontend/docs
- AC ใหม่ใช้เลขต่อจากเลขสูงสุดที่มี (ล่าสุด AC-52) ไม่ใช้เลขซ้ำ · บันทึกว่าเพิ่มเมื่อไรใน changes ของ feature นั้น
- กฎที่กระทบหลาย feature เขียนเต็มที่เจ้าของ แล้วที่อื่นอ้าง "(ดู AC-n)"
- ทุกข้อใน spec เขียนแบบ "ทำแบบนี้ → ได้ผลแบบนี้" · คำอย่าง "ข้อมูลไม่ถูกต้อง", "ไม่พบข้อมูล", "ไม่มีสิทธิ์" แปลงเป็นรหัส error ตาม AC-21
- ป้าย: [ช่องว่าง] โค้ดทำอยู่จริงแต่น่าจะไม่ได้ตั้งใจ รอ human ตัดสิน · ตกลงจะทำแต่ยังไม่มี · [ยังไม่ยืนยัน] อนุมานจากโค้ด ยังไม่ได้รันเทส · [ยอมรับความเสี่ยง] ตัดสินแล้วว่ารับได้

## กติกาทุก task (จาก AGENTS.md)
- ทำทีละ task ห้ามรวมขอบเขต
- task Test ต้องแดงก่อน แล้ว task Implement ที่ตามมาทำให้เขียว
- task Test ที่ไม่มี Implement คู่ คือเทสของพฤติกรรมเดิม → ถ้าแดงเพราะโค้ดไม่ตรง spec ให้หยุดแล้วแตก task ใหม่ ห้ามแก้เทสให้ผ่าน
- task ที่ขึ้นต้นด้วย ⚖ ต้องให้ human ตัดสินก่อน แล้วแก้ AC ใน spec ให้ตรงกับที่ตัดสิน จึงเริ่มเขียนเทส
- กฎธุรกิจใหม่ต้องมีกฎที่ฐานข้อมูลรองรับ ไม่ใช่แค่ในโปรแกรม
- เปลี่ยนช่องทางหรือคำตอบของระบบ → แก้ docs/openapi.yaml และ backend/README.md ก่อน แล้วถาม human
- เทสใช้ internal/testsupport (หนึ่งเทสหนึ่งฐานข้อมูลและโฟลเดอร์ไฟล์แยก ลบทิ้งเองเมื่อจบ) · ไฟล์หรือข้อมูลอื่นที่สร้างเพื่อเทสต้องลบทิ้งหลังเทส
- ทุก Implement ที่ปิดช่องว่างได้ ต้องตัดป้ายที่เกี่ยวข้องใน spec ออกด้วย

## คำสั่งใน DoD
- CHECK = cd backend && gofmt -l . && go build ./... && go vet ./... (gofmt ต้องไม่มี output)
- TEST(แพ็กเกจ, ชื่อเทส) = cd backend && go test ./internal/แพ็กเกจ/... -run 'ชื่อเทส' -race -count=1
- ALL = cd backend && go test ./... -race -count=1

## ผู้ใช้
- Guest ดูสาขา ดูห้อง ค้นหาห้องว่าง สมัครสมาชิก
- Member จองรายวันหรือรายเดือน แจ้งชำระพร้อมสลิป ดูและยกเลิกการจองของตัวเอง รับแจ้งเตือน ล็อกอินด้วยรหัสผ่านหรือ Google/Facebook
- Admin จัดการห้องและสาขา อนุมัติ ปฏิเสธ ยกเลิก นัดทำสัญญา ดูแดชบอร์ดและประวัติ ได้เฉพาะสาขาที่ผูกอยู่ 1 สาขา
- Super Admin ทำได้ทุกอย่างในทุกสาขา และจัดการบัญชีผู้ดูแล
- ฐานข้อมูลบังคับ: admin ต้องผูกสาขาและบทบาทอื่นห้ามผูก · หนึ่งสาขามี admin ที่ยังไม่ถูกลบได้คนเดียว · ทั้งระบบมี super admin คนเดียว
- บทบาท สาขา และสถานะบัญชีอ่านจากฐานข้อมูลทุกคำขอ การลบ ระงับ ย้ายสาขาจึงมีผลทันที

## สิ่งที่ระบบยังไม่มี
- สร้าง ลบ เปิดปิดสาขา · จัดการประเภทห้องและรายการสิ่งอำนวยความสะดวกกลาง · สร้าง super admin (ทำได้ทาง seed หรือฐานข้อมูลเท่านั้น)
- ชำระเงินออนไลน์ คืนเงิน ใบเสร็จ · ยืนยันหรือเปลี่ยนอีเมล · ส่งอีเมลหรือ SMS (แจ้งเตือนอยู่ในระบบอย่างเดียว)
- ระงับหรือลบบัญชี member · member รีเซ็ตรหัสเองเมื่อลืม (AC-23) · ใบจองหมดอายุเอง (AC-16) — สองข้อหลังตัดสินไม่ทำ 2026-10-16
- จบสัญญาหรือเช็คเอาท์ (แอดมินเปลี่ยนสถานะห้องเอง) · บังคับเปลี่ยนรหัสตั้งต้นของผู้ดูแล (มีแค่ธง ดู AC-48)
- หน้าเว็บที่ยังไม่มี ดู [frontend/docs](../../frontend/docs/README.md#หน้าเว็บที่ยังไม่มี)

## แผนที่ AC → โฟลเดอร์

| กลุ่ม | feature | AC |
|---|---|---|
| 00-walking-skeleton | 001-platform-foundation | 15, 21, 22, ข้อมูลตั้งต้น (seed) |
| 01-user | 001-user-permissions | 4, 5 |
| 01-user | 002-authentication | 1, 2, 3, 23, 24 |
| 01-user | 003-profile | 29 |
| 01-user | 004-staff-management | 18 |
| 01-user | 005-members | 28 |
| 02-branch | 001-branch-public | 27 |
| 02-branch | 002-branch-management | 26 |
| 03-room | 001-room-search | 12 |
| 03-room | 002-room-management | 19, 14 |
| 04-booking | 001-create-booking | 6, 7, 8 |
| 04-booking | 002-payment | 9, 17 |
| 04-booking | 003-review-and-cancel | 10, 11, 20 |
| 04-booking | 004-booking-expiry | 16 |
| 05-reporting | 001-dashboard | 25 |
| 05-reporting | 002-activity-log | 13 |

feature ที่มีแค่ฝั่งเดียว: 01-user/006-notifications และ 04-booking/005-my-bookings มีแค่หน้าเว็บ (ระบบหลังบ้านของแจ้งเตือนอยู่ใน AC-5) · 04-booking/004-booking-expiry มีแค่ระบบหลังบ้าน
task อยู่กับ feature ที่เป็นเจ้าของ AC แม้โค้ดจะอยู่คนละ module เช่น T-64 (AC-28) อยู่ที่ 01-user/005-members แต่เทสอยู่ใน modules/booking · T-44 (AC-27) อยู่ที่ 02-branch/001-branch-public แต่โค้ดอยู่ใน modules/room
ข้อยกเว้น: task ที่แก้โค้ดส่วนกลาง (T-03–T-06, T-72, T-75) อยู่ที่ 00-walking-skeleton แม้ AC จะเป็นของ feature อื่น

## แผนที่ไฟล์เดิม → โฟลเดอร์

| ต้นฉบับ | ย้ายไปที่ |
|---|---|
| Task-BE/00-shared.md (T-01–T-06) | 00-walking-skeleton/001-platform-foundation |
| Task-BE/01-account.md (T-07–T-22) | 01-user (แยกตาม AC ของแต่ละ task) |
| Task-BE/02-branch.md (T-23–T-31) | 02-branch/002-branch-management |
| Task-BE/03-room.md (T-32–T-44) | 03-room (แยกตาม AC) · T-44 → 02-branch/001-branch-public |
| Task-BE/04-booking.md (T-45–T-66) | 04-booking (แยกตาม AC) |
| Task-BE/05-reporting.md (T-67–T-71) | 05-reporting (แยกตาม AC) |
| Task-BE/06-seed-ops.md (T-72–T-77) | 00-walking-skeleton/001-platform-foundation |
| docs/SPEC.md (AC-1–AC-29, seed) | spec.md ของ feature เจ้าของ AC |
| docs/PLAN.md | ข้อ 5 (Frontend) → frontend/docs · ข้อ 4 → plan.md ของ feature เจ้าของ AC · ที่เหลือ → 00/001 |
| docs/BUG-AUDIT-2026-10-15.md | ข้อ BE (B-xx) และข้อมูล → backlog.md ของ feature นั้น · ข้อ FE → frontend/docs |
| docs/TASKS.md (เลข T เก่า เลิกใช้แล้ว) | ส่วนที่เสร็จ → CHANGELOG · ส่วนที่ไม่มีใน Task-BE → backlog ของ 00 |

## สถานะการย้าย

| กลุ่ม | สถานะ |
|---|---|
| 00-walking-skeleton | ย้ายแล้ว 2026-10-16 |
| 01-user | ย้ายแล้ว 2026-10-16 |
| 02-branch | ย้ายแล้ว 2026-10-16 |
| 03-room | ย้ายแล้ว 2026-10-16 |
| 04-booking | ย้ายแล้ว 2026-10-16 |
| 05-reporting | ย้ายแล้ว 2026-10-16 |
