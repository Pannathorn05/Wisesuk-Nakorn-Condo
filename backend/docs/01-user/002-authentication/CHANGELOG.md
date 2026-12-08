# Changelog: Authentication (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/01-user/002-authentication/CHANGELOG.md)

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
