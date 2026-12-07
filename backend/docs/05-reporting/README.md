# 05 Reporting (ระบบหลังบ้าน)

แดชบอร์ดสถิติรายสาขา และประวัติการใช้งาน (activity log) · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs/05-reporting](../../../frontend/docs/05-reporting/README.md)

## feature

| feature | ครอบอะไร | AC | task |
|---|---|---|---|
| [001-dashboard](001-dashboard/) | สถิติรายสาขาและกิจกรรมล่าสุด | 25 | T-67, T-70, T-71 |
| [002-activity-log](002-activity-log/) | บันทึกทุกการกระทำที่เปลี่ยนข้อมูล และการดูบันทึก | 13 | T-68, T-69 |

## ขอบเขตโค้ด
`internal/modules/reporting`, `internal/shared/audit` · IP ผู้กระทำจาก `internal/middleware` (เทส `clientip_test.go`)

## สถานะ (ตรวจกับโค้ด 2026-10-16)
- task 5 ข้อของกลุ่มนี้: ปิด 2 ข้อ (T-70, T-71 ตัดสินไม่เปลี่ยน 2026-10-16) · ที่เหลือ 3 ข้อยังไม่เริ่ม — ไม่มีไฟล์เทสเลยใน `modules/reporting` และ `shared/audit`
