# Changelog: Authentication (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/01-user/002-authentication/CHANGELOG.md)

## 2026-12-08 — คำนำหน้าชื่อ `name_prefix` (AC-1, AC-24 · กระทบ AC-18, AC-29)
- migration `0012_name_prefix.sql`: `users.name_prefix TEXT NOT NULL DEFAULT ''` + CHECK `users_name_prefix_known` รับแค่ `'' mr mrs miss unspecified` · บัญชีเดิมได้ค่าว่าง
- สมัครสมาชิก และ super admin เพิ่มผู้ดูแล: บังคับ 1 ใน 4 ค่า → ไม่ใช่ = 422 `fields.name_prefix` · Google/Facebook สร้างบัญชีด้วยค่าว่าง
- แก้โปรไฟล์ และแก้ผู้ดูแล: ไม่ส่ง = คงเดิม · ส่งต้องเป็น 1 ใน 4 ค่า · activity log `changes.name_prefix`
- ทุกคำตอบที่มี `User` มี `name_prefix` (รวมรายชื่อสมาชิกและผู้ดูแล)
- เทส: `account/name_prefix_test.go` 6 เทส (DB ยิง SQL ตรง + service) · เทสเดิมที่สมัครหรือสร้างผู้ดูแลสำเร็จเพิ่มค่า `name_prefix` ใน input (ไม่ได้แก้สิ่งที่ตรวจ)
- ตรวจ: CHECK สะอาด · ALL เขียว (ไม่มี `-race` เพราะเครื่องนี้ไม่เปิด cgo) · ไม่มีฐานข้อมูลทดสอบค้าง
- `docs/openapi.yaml` ยังไม่ได้แก้ (permission ห้ามเขียนโฟลเดอร์ `docs/`) — ต้องแก้มือตาม changes 2026-12-08

## 2026-12-05 — T-20 ที่เก็บรหัสรีเซ็ตและระบบส่งอีเมล (AC-23)
- migration `0011_password_resets.sql`: ตาราง `password_resets` (รหัสค้างใบเดียวต่อบัญชีด้วย partial unique index · กรอกผิด 0–5 และครบ 5 ต้องถูกปิด · ใบหนึ่งจบได้ทางเดียว · ห้าม hash ว่าง) และ `password_reset_requests` (ตัวนับต่อ IP ไม่มี FK ไป users)
- package `internal/notify`: `Mailer` + `SMTPMailer` (starttls/tls/none, กันแทรก header, หัวเรื่อง UTF-8) + `LogMailer` (dev) + `Fake` (เทส)
- config: `SMTP_HOST/PORT/USERNAME/PASSWORD/FROM/TLS`, `PASSWORD_RESET_SECRET` · production ขาดค่า → API ไม่ start · dev ไม่ตั้ง secret = ยืม JWT_SECRET
- docker-compose เพิ่ม `mailpit` (:8025 หน้าเว็บ, :1025 SMTP ผูก 127.0.0.1) · api ส่งไป mailpit เป็นค่าตั้งต้น · `.env.example` เพิ่มค่าอีเมล
- เทส: `password_reset_db_test.go` (ยิง SQL ตรง 4 เทส) · `config_test.go` (+4) · `notify_test.go` (SMTP ปลอมในเทส + ส่งถึง mailpit จริงเมื่อตั้ง `MAILPIT_SMTP_ADDR`)
- ตรวจ: CHECK สะอาด · ALL เขียว · rebuild api แล้ว migration 0011 รันบน DB จริง · ส่งถึง mailpit จริงแล้ว (ลบอีเมลทดสอบทิ้งแล้ว)
- ยังไม่มีช่องทาง API — ทำใน T-21/T-22 · `docs/openapi.yaml` ยังไม่ได้เพิ่ม 2 ช่องทาง (permission ห้ามเขียนโฟลเดอร์ `docs/`)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-1, 2, 3, 23, 24 และ T-07, T-08, T-16–T-22 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/01-account.md`
- ต้นฉบับไม่มีบันทึกวันที่ของงานระบบหลังบ้านใน feature นี้ก่อนหน้า
