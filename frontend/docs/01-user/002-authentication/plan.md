# Plan: Authentication (หน้าเว็บ)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · เนื้อหาด้านล่างสรุปจากโค้ดที่ทำแล้ว (บันทึกใน `docs/Task-FE/README.md` และตรวจไฟล์ 2026-10-16) · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

## โครงที่ใช้อยู่
- เรียก API ผ่าน `api/authApi.jsx` จุดเดียว (register, login, logout) · ระบบหลังบ้านมี `POST /auth/login` เส้นเดียวทุกบทบาท
- token และ `user` (role) เก็บใน `utils/authStorage.jsx` (localStorage) ห้ามสร้างที่เก็บ token ซ้อน · event `onAuthChange` + `hooks/useAuthState.jsx` ให้ทุก component รู้ทันทีเมื่อ login/logout
- ประตู login แยกตามบทบาท: `/login` สมาชิกเท่านั้น · `/admin/login` admin/superadmin เท่านั้น · ค่าคงที่ `MEMBER_LOGIN_ROLES` / `ADMIN_LOGIN_ROLES` ใน `utils/roleRoutes.jsx`
- ประตูที่ปฏิเสธบัญชี: ไม่เก็บ token และยกเลิก refresh token ที่เพิ่งออกให้ฝั่ง server (`discardLoginResult` ใน `api/authApi.jsx`)
- `components/auth/RequireRole.jsx` กัน route ตามบทบาท (สิทธิ์จริงตรวจที่ระบบหลังบ้าน)

## ยังไม่มี
- ต่ออายุ token อัตโนมัติ (AC-43) — ต้องทำใน `api/client.jsx` ตาม plan ของ 00 · หลายแท็บต่ออายุพร้อมกันต้องพึ่งช่วงผ่อนผันของระบบหลังบ้าน (AC-3 ยังไม่ implement)
- ปุ่มและหน้ารับผล Google/Facebook (AC-44)
- หน้าลืมรหัสผ่าน — ไม่ทำ เพราะระบบหลังบ้านตัดสินไม่ทำ AC-23 (2026-10-16) · "ลืมรหัสผ่าน?" ยังพาไปหน้าติดต่อเรา และหน้าผู้ดูแลเป็นข้อความบอกให้ติดต่อหัวหน้าผู้ดูแล
