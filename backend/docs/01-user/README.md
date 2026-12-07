# 01 User (ระบบหลังบ้าน)

บัญชีผู้ใช้ทุกบทบาท: สิทธิ์ การล็อกอิน โปรไฟล์ บัญชีผู้ดูแล และรายชื่อสมาชิก · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs/01-user](../../../frontend/docs/01-user/README.md)

## feature

| feature | ครอบอะไร | AC | task |
|---|---|---|---|
| [001-user-permissions](001-user-permissions/) | admin ถูกล็อกที่สาขาเดียว, member เห็นแค่ของตัวเอง, แจ้งเตือน | 4, 5 | T-09, T-10 (T-05, T-06 อยู่ที่ 00) |
| [002-authentication](002-authentication/) | สมัคร, ล็อกอิน, token, ลืมรหัสผ่าน (ไม่มี), Google/Facebook | 1, 2, 3, 23, 24 | T-07, T-08, T-16, T-17 (T-18–T-22 ปิด · T-75 อยู่ที่ 00) |
| [003-profile](003-profile/) | โปรไฟล์และเปลี่ยนรหัสผ่าน | 29 | T-11 (T-12, T-13 ปิด) |
| [004-staff-management](004-staff-management/) | super admin จัดการบัญชีผู้ดูแล | 18 | T-14, T-15 |
| [005-members](005-members/) | รายชื่อสมาชิกและประวัติการจองรายคน | 28 | T-64 |

## ขอบเขตโค้ด
`internal/modules/account`, `internal/auth`, `internal/oauth`, `internal/shared/access` · ประวัติการจองรายคน (AC-28) อยู่ใน `internal/modules/booking`
migrations ที่เกี่ยวข้อง: `0004_oauth.sql`, `0005_admin_branch_rules.sql`, `0006_must_change_password.sql`, `0007_staff_soft_delete.sql`, `0008_login_attempts.sql`, `0009_admin_unassigned.sql`

## สถานะ (ตรวจกับโค้ด 2026-10-16)
- task 18 ข้อของกลุ่มนี้: ปิด 7 ข้อ (T-12, T-13, T-18–T-22 ตัดสินไม่เปลี่ยน 2026-10-16) · ที่เหลือ 11 ข้อยังไม่เริ่ม — ไม่มีเทสที่ DoD ระบุ (TestRegister, TestToken, TestProfile, TestUpdateStaffUnknownBranch, TestListBookings, notifications_test.go)
- เทสที่มีแล้ว: `account/oauth_test.go`, `ratelimit_test.go`, `revocation_test.go`, `staff_test.go`
- รหัสแจ้งเตือนยังเป็นชนิด `UserID` ใน `account/model.go` (ช่องว่าง AC-5 → T-10) · ไม่มีช่องทาง forgot-password ในโค้ด (AC-23 ยอมรับความเสี่ยง)
