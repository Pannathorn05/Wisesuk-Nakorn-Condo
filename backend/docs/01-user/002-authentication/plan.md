# Plan: Authentication (ระบบหลังบ้าน)

ยกจาก `docs/PLAN.md` ข้อ 6 เมื่อ 2026-10-16 · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## Testing
- AC ที่มีคำว่า "พร้อมกัน" ต้องรันด้วย goroutine จริง: AC-3 (refresh ซ้ำ)
- AC-2 (timing) แยกออกจาก suite ปกติ — วัด median 50 ครั้ง

## ข้อมูลในโค้ด (ตรวจ 2026-10-16)
- migrations: `0004_oauth.sql` (การผูกบัญชี Google/Facebook), `0006_must_change_password.sql`, `0008_login_attempts.sql` (ตัวนับการล็อกอินผิด)
- ไม่มีที่เก็บรหัสรีเซ็ตและระบบส่งอีเมล — ลืมรหัสผ่าน (AC-23) เปิดกลับมาทำ 2026-12-05 ตามแผนข้างล่าง

## ลืมรหัสผ่าน (AC-23) — แผน 2026-12-05

### ช่องทาง
- `POST /api/v1/auth/forgot-password` `{email}` → 204 เสมอ (ยกเว้นเกินเพดานต่อ IP → 429)
- `POST /api/v1/auth/reset-password` `{email, code, new_password, confirm_password}` → 204 · รหัสใช้ไม่ได้ → 400 `bad_request` "รหัสไม่ถูกต้องหรือหมดอายุ" · รหัสผ่านใหม่ผิดกติกา → 422 `validation_failed`
- อยู่ในกลุ่มสาธารณะ (`PublicRoutes` ของ account) เหมือน login

### ฐานข้อมูล — migration `0011_password_resets.sql`
- ตาราง `password_resets`: `id`, `user_id` (FK users ON DELETE CASCADE), `code_hash`, `expires_at`, `used_at`, `invalidated_at`, `failed_attempts`, `requested_ip`, `created_at`
- partial unique index บน `user_id` WHERE `used_at IS NULL AND invalidated_at IS NULL` → หนึ่งบัญชีมีรหัสค้างได้ใบเดียว · ขอใหม่ต้องตั้ง `invalidated_at` ให้ใบเก่าในธุรกรรมเดียวกัน
- CHECK `failed_attempts BETWEEN 0 AND 5` · CHECK ครบ 5 ต้องมี `invalidated_at` · CHECK `used_at` กับ `invalidated_at` ห้ามมีทั้งคู่ · CHECK `expires_at > created_at` · CHECK `code_hash <> ''`
- index `(user_id, created_at)` นับคำขอรายชั่วโมงต่อบัญชี
- ตัวนับต่อ IP ต้องนับคำขอของอีเมลที่ไม่มีบัญชีด้วย → ตารางแยก `password_reset_requests` (`email`, `ip`, `created_at`) + index `(ip, created_at)` ไม่มี FK ไป users แบบเดียวกับ `login_attempts` (0008)

### รหัส OTP
- 6 หลักจาก `crypto/rand` · เก็บ HMAC-SHA256 ของรหัสด้วย secret ฝั่งเซิร์ฟเวอร์ (ไม่ใช่ SHA256 เปล่า เพราะรหัส 6 หลักไล่หาจาก hash ได้ถ้าฐานข้อมูลรั่ว)
- ตรวจด้วย `hmac.Equal` · ตรวจรหัสและตั้งรหัสใหม่ในธุรกรรมเดียวกันพร้อม `SELECT ... FOR UPDATE` แถวรหัส กันใช้ซ้ำพร้อมกัน
- ผิด → เพิ่ม `failed_attempts` · ครบ 5 → ตั้ง `invalidated_at`

### กันการเดาบัญชี
- ทุกกรณีตอบ 204 · การส่งอีเมลทำใน goroutine แยก ไม่ให้เวลาเชื่อม SMTP ทำให้เวลาตอบต่างกัน
- อีเมลที่ไม่มีบัญชี → hash bcrypt หลอกหนึ่งครั้งแบบเดียวกับ login (AC-2) เพื่อให้เวลาใกล้กัน

### ระบบส่งอีเมล — package `internal/notify`
- interface `Mailer{ Send(ctx, Message) error }` · ตัวจริงใช้ `net/smtp` (STARTTLS หรือ TLS ตามค่าตั้ง) · เทสใช้ตัวปลอมที่เก็บข้อความไว้ตรวจ
- env: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`, `SMTP_TLS` (`starttls` / `tls` / `none`) · `PASSWORD_RESET_SECRET`
- `APP_ENV=production` แต่ไม่มี `SMTP_HOST`, `SMTP_FROM` หรือ `PASSWORD_RESET_SECRET` (≥ 32 ตัว) → config ไม่ผ่าน API ไม่เริ่ม · `SMTP_TLS` นอกจาก starttls/tls/none → ไม่ผ่านทุกโหมด
- dev: service `mailpit` ใน docker-compose (SMTP :1025, หน้าเว็บ :8025) · api ใน compose ส่งไป mailpit เป็นค่าตั้งต้น · `go run` บนเครื่องที่ไม่ตั้ง `SMTP_HOST` → `LogMailer` พิมพ์อีเมลลง log · ไม่ตั้ง `PASSWORD_RESET_SECRET` → ยืม `JWT_SECRET`
- [ยอมรับความเสี่ยง] compose ใช้ mailpit เป็นค่าตั้งต้นแม้ `APP_ENV=production` — กันไว้ด้วยการบังคับ `SMTP_FROM` และ `PASSWORD_RESET_SECRET` ใน production

### อื่น ๆ
- ตั้งรหัสใหม่สำเร็จ → `RevokeAllRefreshTokens` ตัวเดียวกับ `ChangePassword`
- การกระทำใหม่ในประวัติ: `auth.password_reset_request`, `auth.password_reset` (32 → 34)
- SMS ยังไม่ทำ จึงยังไม่มีคอลัมน์ช่องทางในตาราง · ตอนทำ SMS เพิ่มด้วย migration ใหม่ (ดู [backlog](backlog.md))
