# Spec: Dashboard (หน้าเว็บ)

- ย้ายจาก `docs/SPEC.md` (เขียนย้อนจากโค้ดจริง ณ 2026-09-24) เมื่อ 2026-10-16 · แก้ AC-38 ให้ตรงกับโค้ดจริงเมื่อ 2026-10-16 (ดู [changes](changes/README.md))
- ป้ายและรูปแบบการเขียนดู [README ของ backend/docs](../../../../backend/docs/README.md#กติกาของเอกสาร-ใช้ทั้งสองฝั่ง)
- AC ระบบหลังบ้านของ feature นี้ (AC-25) อยู่ที่ [backend/docs](../../../../backend/docs/05-reporting/001-dashboard/spec.md) · แดชบอร์ดของ admin สาขาอยู่ในข้อแรกของ AC-49 ที่ [04-booking/003-review-and-cancel](../../04-booking/003-review-and-cancel/spec.md) (ดู AC-49)

## Acceptance Criteria

- [X] AC-38: แดชบอร์ดหัวหน้าผู้ดูแลระบบ
- การ์ดสถิติ 3 ช่องต่อสาขา และกิจกรรมล่าสุด "บทบาท สาขา การกระทำ" พร้อมเวลา
- การกระทำทั้ง 29 อย่างแสดงเป็นภาษาไทย · การกระทำที่ไม่รู้จักแสดงเป็นรหัสเดิม

