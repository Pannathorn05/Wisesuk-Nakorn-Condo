# Tasks: Dashboard (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-67, T-70, T-71) อยู่ที่ [backend/docs](../../../../backend/docs/05-reporting/001-dashboard/tasks.md)
รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ

superadmin (prototype หน้า 39 ภาพ 52)
- FE-30 · Implement · Layout โซนผู้ดูแลแบบมี sidebar (`AdminShell`) + route · AC-38 · FE-28 · ✅ เสร็จ 2026-09-22
- FE-31 · Implement · การ์ดสรุปรายสาขา · AC-38 · FE-30 · ✅ เสร็จ 2026-09-22
- FE-32 · Implement · กล่องกิจกรรมล่าสุด + แปลการกระทำเป็นไทย · AC-38 · FE-30 · ✅ เสร็จ 2026-09-22
- FE-33 · Implement · เมนู sidebar + Logout + placeholder · AC-38 · FE-30 · ✅ เสร็จ 2026-09-22
- FE-34 · Implement · Responsive + Visual QA · AC-38 · FE-30–FE-33 · ✅ เสร็จ 2026-09-22

admin (prototype หน้า 46 ภาพ 60)
- FE-52 · Implement · `AdminShell` รองรับเมนูตาม role + route `/admin` · AC-49 · FE-30 · ✅ เสร็จ 2026-10-14
- FE-53 · Implement · การ์ดตัวเลข 3 ใบของสาขาตัวเอง · AC-49 · FE-52 · ✅ เสร็จ 2026-10-14
- FE-54 · Implement · ตารางรายการจองล่าสุด · AC-49 · FE-52 · ✅ เสร็จ 2026-10-14
- FE-55 · Implement · ลิงก์ "ดูทั้งหมด" + placeholder เมนูที่เหลือ · AC-49 · FE-52 · ✅ เสร็จ 2026-10-14
- FE-56 · Implement · Responsive + Visual QA · AC-49 · FE-52–FE-55 · ✅ เสร็จ 2026-10-14

superadmin เพิ่มเติม
- FE-101 · Implement · กิจกรรมล่าสุดแสดงชื่อผู้ทำ (`actor_name`) + บรรทัดรองบอกว่าแก้อะไร (`detail.changes`) · AC-38 · FE-32 · ✅ เสร็จ 2026-12-08 · [CHANGELOG](CHANGELOG.md)

FE-28 (guard) อยู่ที่ 01-user/002-authentication · AC-49 มีเจ้าของที่ [04-booking/003-review-and-cancel](../../04-booking/003-review-and-cancel/spec.md)

## ตรวจความครบถ้วนกับ spec (ตรวจโค้ด 2026-10-16)
- AC-38 ข้อชื่อผู้ทำและรายละเอียดที่แก้ → FE-101 (2026-12-08)
- AC-38 ทุกข้อ → FE-30–FE-34
- AC-38 ข้อการกระทำ 29 อย่างเป็นภาษาไทย → แก้ใน `utils/activityLog.jsx` เมื่อ 2026-10-01 · spec แก้ตามโค้ด 2026-10-16
- AC-49 ข้อแดชบอร์ด → FE-52–FE-56
