# Plan: Profile (หน้าเว็บ)

ยังไม่มีแผน — AC-48 ยังไม่แตก task · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

สิ่งที่มีอยู่แล้วให้ใช้ต่อ (ตรวจ 2026-10-16):
- API: `GET/PUT /me`, `POST /me/password` · ธง `must_change_password` ใน `User`
- route `/profile` เป็น `ComingSoonPage` ครอบ `RequireRole roles={["member"]}` · เมนูผู้ใช้ใน header ลิงก์มาที่นี่แล้ว
- ผู้ดูแลก็ต้องใช้หน้าเปลี่ยนรหัส (ข้อธงต้องเปลี่ยนรหัส) แต่ route ตอนนี้กันไว้ให้สมาชิกเท่านั้น — ต้องออกแบบตอนแตก task
