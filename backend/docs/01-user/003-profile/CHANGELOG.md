# Changelog: Profile (ระบบหลังบ้าน)

ใหม่สุดอยู่บน

## 2026-12-08 — อัปโหลดรูปโปรไฟล์ `POST /me/avatar` (AC-29)
- multipart ช่อง `image` → เก็บลงตาราง `assets` ผ่าน `storage.DBStore` ตัวเดียวกับรูปสาขา/ห้อง → `avatar_url` = `/files/:id` · ไม่พึ่งดิสก์ รูปไม่หายตอน deploy ใหม่
- ใช้ได้ทุกบทบาท · บันทึก `user.update_profile` + `changes.avatar_url` (ไม่เพิ่ม action ใหม่) · `PUT /me` ยังรับ `avatar_url` เป็นลิงก์เหมือนเดิม
- ไม่มีลบรูปโปรไฟล์ (ผู้ใช้ไม่ได้เลือก) · รูปเก่าค้างใน `assets` → backlog
- เทส: `account/avatar_test.go` 3 เทส (ยิง HTTP ผ่าน router จริง) แดง 404 ก่อน implement แล้วเขียว · ALL เขียว · CHECK สะอาด
- `docs/openapi.yaml` ยังไม่ได้เพิ่มช่องทางนี้ (permission ห้ามเขียนโฟลเดอร์ `docs/`)

## 2026-12-08 — แก้คำนำหน้าชื่อที่โปรไฟล์ได้ (AC-29)
- `PUT /me` รับ `name_prefix` · ไม่ส่ง = คงเดิม · รายละเอียดดู [CHANGELOG ของ authentication](../002-authentication/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-29 และ T-11–T-13 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/01-account.md`
- ต้นฉบับไม่มีบันทึกการทำงานของ feature นี้ก่อนหน้า
