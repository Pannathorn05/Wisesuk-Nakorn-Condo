# Tasks: Authentication (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้อยู่ที่ [backend/docs](../../../../backend/docs/01-user/002-authentication/tasks.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด

สมาชิก (prototype หน้า 14 ภาพ 19–20)
- FE-21 · Implement · Auth API layer + shared form pieces · AC-36 · FE-00 · ✅ เสร็จ 2026-09-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-22 · Implement · หน้า Login · AC-36 · FE-21 · ✅ เสร็จ 2026-09-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-23 · Implement · หน้า Register · AC-36 · FE-21 · ✅ เสร็จ 2026-09-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-24 · Implement · Header แสดงสถานะ login/logout · AC-36 · FE-21–FE-23 · ✅ เสร็จ 2026-09-08 (ถูกแทนด้วยเมนูผู้ใช้เมื่อ 2026-10-15) · [FRONTEND](tasks/FRONTEND.md)
- FE-25 · Implement · Responsive + Visual QA · AC-36 · FE-22–FE-24 · ✅ เสร็จ 2026-09-08 · [FRONTEND](tasks/FRONTEND.md)

ผู้ดูแล (prototype หน้า 39 ภาพ 51)
- FE-26 · Implement · Layout + route ของโซนผู้ดูแล · AC-37 · — · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-27 · Implement · หน้า Login ผู้ดูแล/หัวหน้าผู้ดูแล · AC-37 · FE-26 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-28 · Implement · Redirect ตาม role + route guard · AC-37 · FE-27 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)
- FE-29 · Implement · Responsive + Visual QA · AC-37 · FE-26–FE-28 · ✅ เสร็จ 2026-09-22 · [FRONTEND](tasks/FRONTEND.md)

คำนำหน้าชื่อ (ระบบหลังบ้านบังคับตั้งแต่ commit 6a7a612 · migration 0012)
- FE-98 · Implement · ช่องคำนำหน้าชื่อในหน้าสมัครสมาชิก (บังคับ) + ของกลาง `utils/namePrefix.js`, `components/auth/AuthSelect.jsx` · AC-36 · FE-23 · ✅ เสร็จ 2026-12-08 · [CHANGELOG](CHANGELOG.md)

FE-99 (ฟอร์มผู้ดูแล) อยู่ที่ [004-staff-management](../004-staff-management/tasks.md) · FE-100 (โปรไฟล์) อยู่ที่ [003-profile](../003-profile/tasks.md)

## ยังไม่มี task
- AC-43 ต่ออายุการล็อกอินอัตโนมัติ — ยังไม่แตก task (ดู [backlog](backlog.md))
- AC-44 ปุ่ม Google/Facebook + หน้ารับผล — ยังไม่แตก task
- หน้าลืมรหัสผ่าน — ไม่ทำ (ระบบหลังบ้านตัดสินไม่ทำ AC-23 เมื่อ 2026-10-16)

## ตรวจความครบถ้วนกับ spec
- AC-36 ข้อคำนำหน้าชื่อ → FE-98
- AC-36 [ช่องว่าง] เบอร์เข้มกว่าระบบหลังบ้าน และไม่ตรวจตัวอักษร+ตัวเลข → ยังไม่มี task (backlog)
- AC-36 ข้อประตูสมาชิกและเมนูผู้ใช้ · AC-37 ข้อยกเลิก refresh token → spec แก้ตามโค้ด 2026-10-16 (ทำเมื่อ 2026-10-15 ดู [CHANGELOG](CHANGELOG.md))
- AC-37 [ช่องว่าง] ไม่บังคับเปลี่ยนรหัสตั้งต้น → AC-48 (003-profile)
- AC-43, AC-44 [ยังไม่ implement] → ยังไม่แตก task
