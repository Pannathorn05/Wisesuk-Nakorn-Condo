# Backlog: Staff management (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ที่มา: `docs/BUG-AUDIT-2026-10-15.md` · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/01-user/004-staff-management/backlog.md)

- 🟠 F-M2 / AC-39 [ช่องว่าง] ข้อความยืนยันลบผู้ดูแลบอก "ลบถาวร กู้คืนไม่ได้" แต่ระบบหลังบ้านเป็น soft delete — แก้ข้อความ + คอมเมนต์ใน `pages/superadmin/Staff/ConfirmDeleteModal.jsx` (ตรวจ 2026-10-16 ยังผิดอยู่)
- AC-39 [ช่องว่าง] ระงับบัญชี / ตั้งรหัสใหม่ผู้ดูแล + แสดงว่าใครถูกระงับ — API มีแล้ว `PUT /superadmin/staff/{id}` (`is_active`, `password`) (ข้อ 5 #8)
- เบอร์โทรในฟอร์มผู้ดูแล: แผน FE-36 ใน tasks/FRONTEND.md เขียนว่าใช้ `^[0-9]{9,10}$` แต่โค้ดจริง (`StaffFormModal.jsx`) ใช้กติกาเดียวกับระบบหลังบ้าน — แผนเป็นบันทึกเก่า ไม่ต้องแก้
