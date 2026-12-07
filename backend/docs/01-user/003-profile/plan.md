# Plan: Profile (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ธงต้องเปลี่ยนรหัส (`must_change_password`) มาจาก migration `0006_must_change_password.sql` · ระบบหลังบ้านปลดธงเมื่อเปลี่ยนรหัสสำเร็จ แต่ไม่บังคับ — การบังคับอยู่ที่หน้าเว็บ (AC-48)
- T-13 จะใช้ตัวตรวจลิงก์รูปแบบเดียวกับช่องรูปอื่น (http หรือ https)
