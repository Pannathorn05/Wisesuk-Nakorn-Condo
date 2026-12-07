# Backlog: Dashboard (หน้าเว็บ)

ปัญหาที่รู้แล้วแต่ยังไม่ได้แตกเป็น task · ตัดสินแล้วจะทำ → แตกเป็น task ใน [tasks.md](tasks.md) แล้วลบออกจากที่นี่
ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/05-reporting/001-dashboard/backlog.md)

## รอระบบหลังบ้าน
- ข้อความกิจกรรมในภาพ 52 ลงท้าย "รายวัน" แต่ `ActivityLog` ไม่มี field ประเภทการเข้าพัก (backend backlog ข้อ 4 #11)
- superadmin เลือกดูแดชบอร์ดสาขาเดียว — รอ T-70, T-71

## ตัดสินใจได้เอง
- ข้อความกิจกรรมใช้ `actor_role + branch_name + action` ตามภาพ ทั้งที่ `actor_name` ก็มีใน response — ถ้าทีมอยากโชว์ชื่อคนด้วย แก้ที่ `formatActivityText` จุดเดียว
