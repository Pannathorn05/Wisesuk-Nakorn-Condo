# Changelog: Notifications (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` หัวข้อ "Header ของสมาชิกที่ login แล้ว"

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-47 ย้ายมาจาก `docs/SPEC.md`

## 2026-10-15 — กระดิ่งแจ้งเตือนใน header (ผู้ใช้สั่งตรง ไม่ได้แตก task)
- `components/layout/NotificationBell.jsx` + `api/meApi.jsx` — กระดิ่ง (`IconBell` ใหม่) แสดงตัวเลข `unread_count` จริง · prototype ไม่มีภาพกล่องแจ้งเตือน จึงทำกล่องรายการแบบเรียบ + เปิดแล้วเรียก `POST /me/notifications/read {}` (อ่านทั้งหมด — ไม่ใช้แบบรายการเดียวเพราะ `Notification.id` จาก backend มี prefix `usr-` ผิด ส่งไปได้ 400) · โหลดไม่ได้ header ไม่พัง
- จอแคบ: กระดิ่งอยู่บน header ข้างปุ่มเมนู
- ตรวจด้วย browser จริง (ร่วมกับเมนูผู้ใช้) ผ่านครบ 2 รอบ: กระดิ่ง ข้อมูลจริง (ว่าง) + POST read `{}` จริง, ตัวเลข/รายการ (เขียนทับ response), 500 + ลองใหม่ · เจอและแก้: กล่องแจ้งเตือนบนจอ 390px ล้นซ้าย 2px → ยึดขอบจอแทน · ไม่สร้างข้อมูลในฐานข้อมูล
- หมายเหตุตอนย้าย: ไฟล์อยู่ที่ `front-office/layout/NotificationBell.jsx` แล้ว
