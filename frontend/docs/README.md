# เอกสารสเปกและงานของหน้าเว็บ แยกตาม feature

ระบบจองห้องพักวิเศษสุขนครคอนโด ฝั่ง React (`frontend/`) · ฝั่งระบบหลังบ้านอยู่ที่ [`backend/docs/`](../../backend/docs/README.md) ใช้โครงและชื่อกลุ่มเดียวกัน
กติกาของเอกสาร (เลข AC, ป้าย, รูปแบบการเขียน) ผู้ใช้ และสิ่งที่ระบบยังไม่มี อยู่ที่ [README ของ backend/docs](../../backend/docs/README.md) ที่เดียว

> **ย้ายจาก `docs/` ครบแล้ว** (2026-10-16 · Task-FE 16–18 ตามมา 2026-12-09) — ไฟล์เดิม (`docs/SPEC.md`, `docs/Task-FE/`) เก็บไว้เป็นต้นฉบับอ้างอิงเท่านั้น ไม่อัปเดตแล้ว · **งานใหม่ทุกชิ้นเขียนที่นี่เท่านั้น** · spec ในโฟลเดอร์นี้แก้ให้ตรงกับโค้ดจริงเมื่อ 2026-10-16 (profile และ booking ของสมาชิก 2026-12-09)

## โครง
เหมือน backend/docs: `<NN-กลุ่ม>/<NNN-feature>/` มี spec.md, plan.md, tasks.md, `tasks/<ชั้น>.md`, changes/README.md, CHANGELOG.md, backlog.md
feature ใหม่ให้ก็อปจาก [_template/](_template/README.md) ซึ่งบอกด้วยว่าแต่ละไฟล์ใส่อะไร และลำดับการทำงาน spec → plan → tasks → ลงมือ → CHANGELOG
ชั้นใน `tasks/` ของหน้าเว็บ: `API_CLIENT`, `FRONTEND`, `DESIGN_SYSTEM`, `FRONTEND_HARDENING`

## กติกาทุก task หน้าเว็บ
- task ใช้ prefix FE- (ไม่ใช่ T-) เพื่อไม่ให้เลขชนกับ task ของระบบหลังบ้าน
- อ้างอิง API จริงจาก `docs/openapi.yaml` เท่านั้น — ไม่เดา ไม่สร้าง endpoint ใหม่ ไม่ mock แทนของจริง · ต้องการ API ที่ไม่มี → แจ้ง human
- อ้างอิงหน้าจอจาก `frontend/prototype/ตัวอย่าง Website v2.pdf` (ระบุหน้าและเลขรูปภาพในไฟล์ task) · ไฟล์นี้ไม่อยู่ใน git (ใหญ่เกิน) ขอจากทีมถ้าไม่มี
- task ที่ดึงข้อมูลจาก API ต้องผ่าน E2E checklist 4 สถานะ loading / empty / error (พร้อมปุ่มลองใหม่) / success (AC-42) · ส่วนที่เป็น static ล้วนให้ระบุไว้ชัด — รายละเอียดใน [FRONTEND_HARDENING](00-walking-skeleton/001-platform-foundation/tasks/FRONTEND_HARDENING.md)
- ข้อมูลที่สร้างระหว่างเทสกับ backend จริงต้องคืนค่าให้ตรง baseline หลังเทส

## คำสั่งใน DoD
- TEST = cd frontend && npm test -- --watchAll=false
- BUILD = cd frontend && CI=true npm run build (warning ถือเป็น error)
- LINT = cd frontend && npx eslint src/

## หน้าเว็บที่ยังไม่มี
อัปเดต 2026-12-09 จากโค้ดจริง · สถานะละเอียดอยู่ใน tasks.md ของแต่ละ feature
- [ยังไม่ implement] ต่ออายุการล็อกอิน (AC-43) · ปุ่ม Google/Facebook (AC-44) · หน้ารายละเอียดห้อง `/rooms/:id` (AC-45) · ยกเลิกใบจองและหน้ารายละเอียดใบจองของสมาชิก (AC-46) · หน้าแจ้งเตือนเต็ม (AC-47 มีแค่กระดิ่ง + อ่านทั้งหมด) · ลบรูปโปรไฟล์และบังคับผู้ดูแลเปลี่ยนรหัส (AC-48)
- ทำแล้วแต่ยังไม่ได้ตรวจในเบราว์เซอร์: โปรไฟล์ (FE-81–FE-85, FE-103 เปลี่ยนรูป, FE-104 – FE-107 โปรไฟล์ผู้ดูแล / ยืนยันก่อนบันทึก) · การจองของฉัน (FE-86–FE-90) · จอง + แจ้งชำระ (FE-91–FE-97)

## แผนที่ AC → โฟลเดอร์

| กลุ่ม | feature | AC |
|---|---|---|
| 00-walking-skeleton | 001-platform-foundation | 30, 31, 42 |
| 01-user | 002-authentication | 36, 37, 43, 44 |
| 01-user | 003-profile | 48 |
| 01-user | 004-staff-management | 39 |
| 01-user | 005-members | 50 |
| 01-user | 006-notifications | 47 |
| 02-branch | 001-branch-public | 32, 33, 35 |
| 02-branch | 002-branch-management | 40, 51 |
| 03-room | 001-room-search | 34 |
| 03-room | 002-room-management | 52 |
| 04-booking | 001-create-booking | 45 |
| 04-booking | 003-review-and-cancel | 49 |
| 04-booking | 005-my-bookings | 46 |
| 05-reporting | 001-dashboard | 38 (และข้อแดชบอร์ดของ AC-49 — ดู AC-49) |
| 05-reporting | 002-activity-log | 41 |

AC-49 (หน้าของ admin สาขา) มีเจ้าของที่ 04-booking/003-review-and-cancel ทั้งข้อ เพราะข้อส่วนใหญ่เป็นเรื่องการจอง · ข้อแดชบอร์ดถูกอ้างจาก 05-reporting/001-dashboard
AC ที่เพิ่มหลัง docs/SPEC.md (เลขต่อจาก AC-49, เพิ่มเมื่อ 2026-10-16 เขียนจากโค้ดจริง): AC-50 หน้าสมาชิกของ admin · AC-51 หน้ารายละเอียดสาขาของ admin · AC-52 หน้าจัดการห้องของ admin
feature ที่มีแค่ฝั่งหน้าเว็บ: 01-user/006-notifications, 04-booking/005-my-bookings · 01-user/001-user-permissions มีแค่ฝั่งระบบหลังบ้าน

## แผนที่ไฟล์เดิม → โฟลเดอร์

| ต้นฉบับ | ย้ายไปที่ |
|---|---|
| Task-FE/01-homepage.md | FE-00, FE-01 → 00-walking-skeleton/001-platform-foundation · FE-02–FE-07 → 02-branch/001-branch-public |
| Task-FE/02-branches.md, 04-contact.md | 02-branch/001-branch-public |
| Task-FE/03-room-search.md | 03-room/001-room-search |
| Task-FE/05-login-register.md, 06-admin-login.md | 01-user/002-authentication |
| Task-FE/07-superadmin-dashboard.md, 11-admin-dashboard.md | 05-reporting/001-dashboard |
| Task-FE/08-superadmin-staff.md | 01-user/004-staff-management |
| Task-FE/09-superadmin-branches.md, 14-admin-branch.md | 02-branch/002-branch-management |
| Task-FE/10-superadmin-activity-logs.md | 05-reporting/002-activity-log |
| Task-FE/12-admin-bookings.md | 04-booking/003-review-and-cancel |
| Task-FE/13-admin-rooms.md | 03-room/002-room-management |
| Task-FE/15-admin-members.md | 01-user/005-members |
| Task-FE/16-member-profile.md (ย้าย 2026-12-09) | 01-user/003-profile |
| Task-FE/17-member-bookings.md (ย้าย 2026-12-09) | 04-booking/005-my-bookings |
| Task-FE/18-member-booking-payment.md (ย้าย 2026-12-09) | 04-booking/001-create-booking (FE-94–FE-96 เป็นของ 005-my-bookings) |
| ส่วน "สถานะการ implement" ใน Task-FE/README.md | CHANGELOG.md ของ feature นั้น |
| docs/SPEC.md (AC-30–AC-49) | spec.md ของ feature เจ้าของ AC |
| docs/PLAN.md ข้อ 5 | 00-walking-skeleton/001-platform-foundation/plan.md |
| docs/BUG-AUDIT-2026-10-15.md ข้อ FE (F-xx) | backlog.md ของ feature นั้น |
| docs/c.md (ขอบเขตงานหน้าเว็บ) | ประวัติขอบเขตสรุปไว้ใน changes ของ 00 · ตัวไฟล์ยังไม่ย้าย |

## สถานะการย้าย

| กลุ่ม | สถานะ |
|---|---|
| 00-walking-skeleton | ย้ายแล้ว 2026-10-16 |
| 01-user | ย้ายแล้ว 2026-10-16 · 003-profile เติม 2026-12-09 |
| 02-branch | ย้ายแล้ว 2026-10-16 |
| 03-room | ย้ายแล้ว 2026-10-16 |
| 04-booking | ย้ายแล้ว 2026-10-16 · 001, 005 เติม 2026-12-09 |
| 05-reporting | ย้ายแล้ว 2026-10-16 |
