# Tasks: Profile (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-11–T-13) อยู่ที่ [backend/docs](../../../../backend/docs/01-user/003-profile/tasks.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ · รายละเอียด
อ้างอิงหน้าจอ: prototype หน้า 18–19 ภาพ 25–26

- FE-81 · Implement · API + hook + route `/profile` · AC-48 · FE-21, FE-26 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-82 · Implement · การ์ดโปรไฟล์ซ้าย (ใช้ซ้ำ) · AC-48 · FE-81 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-83 · Implement · แท็บข้อมูลส่วนตัว · AC-48 · FE-81, FE-82 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-84 · Implement · แท็บเปลี่ยนรหัสผ่าน · AC-48 · FE-81 · ✅ เสร็จ 2026-12-08 · [FRONTEND](tasks/FRONTEND.md)
- FE-85 · Implement · Responsive + Visual QA + เอกสาร · AC-48 · FE-81–FE-84 · ⚠ โค้ดเสร็จ 2026-12-08 ยังไม่ได้ตรวจในเบราว์เซอร์ · [FRONTEND](tasks/FRONTEND.md)
- FE-100 · Implement · ช่องคำนำหน้าชื่อในแท็บข้อมูลส่วนตัว (ไม่บังคับ ส่งเมื่อเลือก) อยู่หน้าสุดแถวเดียวกับชื่อ-นามสกุล · AC-48 · FE-83, FE-98 · ✅ เสร็จ 2026-12-08 · [CHANGELOG](CHANGELOG.md)
- FE-102 · Implement · ชื่อในการ์ดโปรไฟล์อยู่บรรทัดเดียว ย่อขนาดอัตโนมัติ · AC-48 · FE-82 · ✅ เสร็จ 2026-12-08 · [CHANGELOG](CHANGELOG.md)
- FE-103 · Implement · ปุ่มกล้องเปลี่ยนรูปโปรไฟล์ (`POST /me/avatar`) · AC-48 · FE-82 · ⚠ โค้ดเสร็จ 2026-12-14 ยังไม่ได้ลองอัปโหลดจริงในเบราว์เซอร์ · [CHANGELOG](CHANGELOG.md)

- FE-104 · Implement · หน้าข้อมูลส่วนตัวของผู้ดูแล `/admin/profile` · `/superadmin/profile` (เมนูแยกใน sidebar, ใช้ฟอร์มร่วมกับ `/profile`, superadmin ล็อกเบอร์บริษัท) + จัดรูปแบบเบอร์ `080-000-0001` ทุกหน้า · ผู้ใช้สั่ง (ไม่มีใน prototype) · FE-83, FE-84, FE-103 · ⚠ โค้ดเสร็จ 2026-12-15 ยังไม่ได้ตรวจในเบราว์เซอร์ · [CHANGELOG](CHANGELOG.md) · [changes](changes/README.md)
- FE-105 · Implement · หน้าต่างดูตัวอย่างรูปโปรไฟล์ก่อนกดยืนยันเปลี่ยนรูป · ผู้ใช้สั่ง · FE-103 · ⚠ โค้ดเสร็จ 2026-12-15 ยังไม่ได้ตรวจในเบราว์เซอร์ · [CHANGELOG](CHANGELOG.md)
- FE-106 · Implement · หน้าต่างยืนยันสรุปข้อมูลที่เปลี่ยนก่อนบันทึกข้อมูลส่วนตัว · ผู้ใช้สั่ง · FE-83, FE-105 · ⚠ โค้ดเสร็จ 2026-12-15 ยังไม่ได้ตรวจในเบราว์เซอร์ · [CHANGELOG](CHANGELOG.md)
- FE-107 · Implement · คำเตือน "ออกจากระบบทุกอุปกรณ์" ในแท็บเปลี่ยนรหัสผ่าน · ผู้ใช้สั่ง · FE-84 · ⚠ โค้ดเสร็จ 2026-12-15 ยังไม่ได้ตรวจในเบราว์เซอร์ · [CHANGELOG](CHANGELOG.md)
- FE-108 · Implement · ตัวกัน route: ธง `must_change_password` → พาไปหน้าเปลี่ยนรหัสของผู้ดูแล · AC-48, AC-37 · FE-104 · ✅ เสร็จ 2026-12-15 (ยังไม่ได้ตรวจกับระบบหลังบ้านจริง — ทำใน FE-110) · [FORCE-PASSWORD-CHANGE](tasks/FORCE-PASSWORD-CHANGE.md)
- FE-109 · Implement · หน้าตาโหมดบังคับเปลี่ยนรหัส (ซ่อนแท็บข้อมูล, กล่องข้อความ, เมนู sidebar กดไม่ได้) · AC-48 · FE-108 · ✅ เสร็จ 2026-12-15 (ยังไม่ได้ตรวจในเบราว์เซอร์ — ทำใน FE-110) · [FORCE-PASSWORD-CHANGE](tasks/FORCE-PASSWORD-CHANGE.md)
- FE-110 · QA · ตรวจกับระบบหลังบ้านจริง (รีเซ็ต → บังคับเปลี่ยน → คืนค่า DB) + เอกสาร · AC-48, AC-37 · FE-108, FE-109, FE-111 · 🟡 ตรวจกับระบบหลังบ้านจริงผ่าน API + คืนค่า DB แล้ว 2026-12-18 · เหลือตรวจในเบราว์เซอร์ (ข้อ 3 ส่วนหน้าจอ, ข้อ 6) · [FORCE-PASSWORD-CHANGE](tasks/FORCE-PASSWORD-CHANGE.md)

FE-111 (ปุ่มรีเซ็ตรหัสผ่านของ superadmin) อยู่ที่ [004-staff-management](../004-staff-management/tasks.md)
FE-98 (คำนำหน้าชื่อหน้าสมัครสมาชิก + ของกลาง) อยู่ที่ [002-authentication](../002-authentication/tasks.md)

## ยังไม่มี task
- ลบรูปโปรไฟล์ — รอระบบหลังบ้าน (ดู [backlog](backlog.md))

## ตรวจความครบถ้วนกับ spec
- AC-48 ข้อหน้าโปรไฟล์ แท็บข้อมูล แท็บรหัสผ่าน → FE-81–FE-85
- AC-48 ข้อคำนำหน้าชื่อ → FE-100 · ข้อชื่อบรรทัดเดียว → FE-102 · ข้อรูปโปรไฟล์ → FE-103
- นอก prototype (ผู้ใช้สั่ง 2026-12-15): โปรไฟล์ผู้ดูแล + รูปแบบเบอร์ → FE-104
- AC-48 [ยังไม่ implement] บังคับเปลี่ยนรหัส (+ AC-37 ช่องว่าง) → FE-108 – FE-110 (แตก task 2026-12-15)
