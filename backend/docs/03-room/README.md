# 03 Room (ระบบหลังบ้าน)

ห้องพัก: ค้นหาห้องว่าง จัดการห้องโดยผู้ดูแล และรูปภาพของสาขาและห้อง · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs/03-room](../../../frontend/docs/03-room/README.md)

## feature

| feature | ครอบอะไร | AC | task |
|---|---|---|---|
| [001-room-search](001-room-search/) | ค้นหาห้องว่างพร้อมตัวกรอง | 12 | T-32, T-42, T-43 |
| [002-room-management](002-room-management/) | เพิ่ม แก้ เปลี่ยนสถานะ ลบห้อง · รูปภาพสาขาและห้อง | 19, 14 | T-33–T-41 (T-03, T-04 อยู่ที่ 00) |

## ขอบเขตโค้ด
`internal/modules/room`, `internal/storage` · migrations: `0001_init.sql` (ตาราง rooms), `0003_assets.sql` (ไฟล์รูปในฐานข้อมูล)

## สถานะ (ตรวจกับโค้ด 2026-10-16)
- task 12 ข้อของกลุ่มนี้: ปิด 4 ข้อ (T-36, T-37, T-40, T-41 ตัดสินไม่เปลี่ยน 2026-10-16) · ที่เหลือ 8 ข้อยังไม่เริ่ม — ไม่มีเทสที่ DoD ระบุ (TestSearchRooms, TestRoomLifecycle, TestRoomTypeMustBelongToBranch, TestDeleteImageMustMatchRoom, TestSearchMonthlyMatchesBooking)
- เทสที่มีแล้ว: `room/amenities_test.go`, `room/closed_test.go`, `room/images_test.go`, `storage/asset_test.go`
