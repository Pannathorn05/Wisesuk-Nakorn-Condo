# Plan: Activity log (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดที่ทำแล้ว 2026-10-01 (ตรวจไฟล์ 2026-10-16) · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- หน้า `pages/superadmin/ActivityLogs/ActivityLogsPage.jsx` route `/superadmin/activity-logs`
- `api/adminApi.jsx` → `listActivityLogs` · `hooks/useActivityLogs.jsx` (ค่าคงที่ `ACTIVITY_ACTOR_ROLE = "admin"` — เปลี่ยนจุดเดียวถ้าทีมอยากเห็นทุกบทบาท)
- แถบค้นหา (หยุดพิมพ์ 400ms) + dropdown สาขา (`FilterDropdown`) + ตาราง 4 คอลัมน์ + `Pagination` · ตัวกรองอยู่ใน URL (`?branch_id=&search=&page=`)
- `utils/activityLog.jsx` แปลการกระทำครบ 29 ค่า ใช้ร่วมกับแดชบอร์ด
