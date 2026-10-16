# Backlog: Branch management (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/02-branch/002-branch-management/backlog.md)

## รอระบบหลังบ้าน
- admin ของสาขาที่ปิดใช้งานเปิดหน้าไม่ได้ (ได้ 404 จาก `GET /branches/{id}`) ทั้งที่ระบบหลังบ้านยังให้แก้ได้ — ต้องการ `GET /admin/branch`
- prototype มีช่อง "ที่จอดรถ" และ "เงินประกัน" แบบข้อความ แต่ `Branch` ไม่มี field รองรับ

## ยังไม่ทำ
- รูปปกสาขา (`POST /admin/branch/cover`) — ไม่มีใน prototype
- สาขาที่แก้จากหน้านี้ ยังไม่เห็นผลในแกลเลอรีและแผนที่ของหน้า Guest (ดู backlog ของ 001-branch-public F-M1, F-M5)
