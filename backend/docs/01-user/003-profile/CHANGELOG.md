# Changelog: Profile (ระบบหลังบ้าน)

ใหม่สุดอยู่บน

## 2026-12-15 — จำกัดการกรอกรหัสเดิมผิดที่ `POST /me/password` (AC-29, T-80, T-81)
- ผิด 5 ครั้งใน 15 นาที → 429 `too_many_requests` + `Retry-After` · นับต่อบัญชี · ครั้งที่ 5 เพิกถอน refresh token ทุกใบ · สำเร็จล้างตัวนับ
- migration `0014_password_change_attempts.sql` · ล็อกแถวบัญชีกันยิงพร้อมกันหลุดเพดาน
- action ใหม่ `user.change_password_failed` (`reason`, `sessions_revoked`)
- หน้าเว็บ: ต้องรับมือ 429 ที่หน้าเปลี่ยนรหัส (แสดงข้อความจาก `error.message`) · ผิดครบ 5 ครั้ง refresh จะใช้ไม่ได้ ผู้ใช้จะถูกพาออกจากระบบเมื่อ access token หมดอายุ
- เทส: `account/password_change_limit_test.go` 9 เทส แดงก่อน implement แล้วเขียว · ALL เขียว · CHECK สะอาด · ค้าง `docs/openapi.yaml`

## 2026-12-15 — ลบรูปโปรไฟล์ `DELETE /me/avatar` (AC-29, คำขอจากทีมหน้าเว็บ)
- ทุกบทบาท · `avatar_url` เป็นค่าว่าง · บันทึก `user.update_profile` + `changes.avatar_url`
- ค่าไม่เปลี่ยน (ลบตอนไม่มีรูป หรืออัปโหลดไฟล์เดิมซ้ำ) → 200 ไม่บันทึกประวัติ
- เทส: `TestDeleteAvatar`, `TestDeleteAvatarRequiresLogin` แดง 405 ก่อน implement แล้วเขียว · ALL เขียว · CHECK สะอาด

## 2026-12-08 — อัปโหลดรูปโปรไฟล์ `POST /me/avatar` (AC-29)
- multipart ช่อง `image` → เก็บลงตาราง `assets` ผ่าน `storage.DBStore` ตัวเดียวกับรูปสาขา/ห้อง → `avatar_url` = `/files/:id` · ไม่พึ่งดิสก์ รูปไม่หายตอน deploy ใหม่
- ใช้ได้ทุกบทบาท · บันทึก `user.update_profile` + `changes.avatar_url` (ไม่เพิ่ม action ใหม่) · `PUT /me` ยังรับ `avatar_url` เป็นลิงก์เหมือนเดิม
- ยังไม่มีลบรูปโปรไฟล์ (เพิ่มภายหลัง 2026-12-15) · รูปเก่าค้างใน `assets` → backlog
- เทส: `account/avatar_test.go` 3 เทส (ยิง HTTP ผ่าน router จริง) แดง 404 ก่อน implement แล้วเขียว · ALL เขียว · CHECK สะอาด
- `docs/openapi.yaml` ยังไม่ได้เพิ่มช่องทางนี้ (permission ห้ามเขียนโฟลเดอร์ `docs/`)

## 2026-12-08 — แก้คำนำหน้าชื่อที่โปรไฟล์ได้ (AC-29)
- `PUT /me` รับ `name_prefix` · ไม่ส่ง = คงเดิม · รายละเอียดดู [CHANGELOG ของ authentication](../002-authentication/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-29 และ T-11–T-13 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/01-account.md`
- ต้นฉบับไม่มีบันทึกการทำงานของ feature นี้ก่อนหน้า
