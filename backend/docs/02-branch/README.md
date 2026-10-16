# 02 Branch (ระบบหลังบ้าน)

ข้อมูลสาขา: การแสดงผลสาธารณะ และการแก้รายละเอียดสาขาโดยผู้ดูแล · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs/02-branch](../../../frontend/docs/02-branch/README.md)

## feature

| feature | ครอบอะไร | AC | task |
|---|---|---|---|
| [001-branch-public](001-branch-public/) | สาขาที่เปิดอยู่ และข้อมูลสาธารณะของสาขาและห้อง | 27 | T-44 |
| [002-branch-management](002-branch-management/) | แก้รายละเอียด สิ่งอำนวยความสะดวก สถานที่ใกล้เคียง รูปสาขา | 26 | T-23–T-31 |

## ขอบเขตโค้ด
`internal/modules/branch` · รายละเอียดห้องสาธารณะ (`GET /rooms/{id}`) อยู่ใน `internal/modules/room` · รูปภาพเก็บผ่าน `internal/storage` (AC-14 อยู่ที่ 03-room/002-room-management)

## สถานะ (ตรวจกับโค้ด 2026-10-16)
- task 10 ข้อของกลุ่มนี้: ปิด 3 ข้อ (T-30, T-31, T-44 ตัดสินไม่เปลี่ยน 2026-10-16) · ที่เหลือ 7 ข้อยังไม่เริ่ม — ไม่มีเทสที่ DoD ระบุ (TestUpdateBranch, TestBranchMoneyNotNegative, TestBranchReplaceIsAtomic)
- เทสที่มีแล้ว: `branch/closed_test.go`
- รายการสาขายังเรียง `ORDER BY created_at` อย่างเดียว (BUG-AUDIT B-M8 ดู backlog ของ 001)
