# Spec: Activity log (ระบบหลังบ้าน)

- ย้ายจาก `docs/SPEC.md` (เขียนย้อนจากโค้ดจริง ณ 2026-09-24) เมื่อ 2026-10-16 · เพิ่มรายละเอียดของบันทึก 2026-10-22 (ดู [changes](changes/README.md))
- ป้ายและรูปแบบการเขียนดู [README ของ backend/docs](../../README.md#กติกาของเอกสาร-ใช้ทั้งสองฝั่ง)
- AC หน้าเว็บของ feature นี้ (AC-41) อยู่ที่ [frontend/docs](../../../../frontend/docs/05-reporting/002-activity-log/spec.md)

## Acceptance Criteria

- [X] AC-13: บันทึกทุกการกระทำที่เปลี่ยนข้อมูล
- 32 การกระทำ ครอบบัญชี ผู้ดูแล การจอง สาขา ห้อง · เก็บผู้กระทำ บทบาท ชื่อ สาขา สิ่งที่ถูกกระทำ รายละเอียด IP User-Agent รหัสคำขอ เวลา
- สาขาของบันทึก = สาขาของสิ่งที่ถูกกระทำ (การจอง ห้อง สาขา) หรือของผู้กระทำ (บัญชี ผู้ดูแล)
- IP เชื่อ header เฉพาะเมื่อมาจาก proxy ที่ตั้งไว้ · บันทึกไม่สำเร็จไม่ทำให้ธุรกรรมหลักล้ม · ต่ออายุ token และอ่านแจ้งเตือน ไม่ถูกบันทึก
- admin ดูได้เฉพาะบันทึกของสาขาตัวเอง · super admin เห็นทั้งหมด
- ยิงคำขอที่ทำให้เกิดบันทึก → บันทึกเก็บ `user_agent` จาก header `User-Agent` (ตัดที่ 512 ตัวอักษร) และ `request_id` ตรงกับ header `X-Request-ID` ที่ตอบกลับ (ตัดที่ 128 ตัวอักษร)
- แก้ข้อมูล → `detail.changes` เก็บเฉพาะฟิลด์ที่ค่าเปลี่ยนจริง ในรูป `{"<ฟิลด์>": {"from": ค่าเดิม, "to": ค่าใหม่}}` · ส่งค่าเดิมซ้ำ → ไม่มีฟิลด์นั้นใน `changes`
- `detail` ห้ามมีรหัสผ่าน hash หรือ token ในทุกการกระทำ
- `detail` ของแต่ละการกระทำต้องมี key ต่อไปนี้ (นอกจาก `changes` ที่ระบุไว้)

| การกระทำ | key ใน `detail` |
|---|---|
| `booking.create` | `code`, `stay_type`, `room_number`, `total_amount` |
| `booking.submit_payment` | `code`, `stay_type`, `room_number`, `amount`, `changes.status` |
| `booking.cancel` | `code`, `stay_type`, `room_number`, `changes.status` |
| `booking.approve` | `code`, `stay_type`, `room_number`, `changes.status` |
| `booking.reject` | `code`, `stay_type`, `room_number`, `reason`, `changes.status` |
| `booking.set_appointment` | `code`, `stay_type`, `room_number`, `note`, `changes.appointment_at` |
| `room.create` | `room_number`, `stay_type`, `price`, `status` |
| `room.update` | `room_number`, `changes` (ฟิลด์ของห้องที่แก้) |
| `room.update_image` | `room_number`, `changes.image_url` |
| `room.add_image` | `room_number`, `room_image_id`, `image_url` |
| `room.delete_image` | `room_number`, `room_image_id` |
| `room.update_status` | `room_number`, `status`, `changes.status` |
| `room.delete` | `room_number` |
| `branch.update` | `name`, `changes` (ฟิลด์ของสาขาที่แก้) |
| `branch.set_amenities` | `amenity_ids`, `changes.amenity_ids` |
| `branch.update_nearby` | `count`, `changes.places` (ชื่อสถานที่) |
| `branch.update_cover` | `changes.cover_image_url` |
| `branch.add_image` | `image_url`, `caption` |
| `branch.delete_image` | `image_url` |
| `auth.register` | `email` |
| `auth.login` | `email` |
| `auth.login_failed` | `email`, `reason` = `unknown_email` · `wrong_password` · `no_password` · `rate_limited` · `account_disabled` |
| `auth.logout` | — |
| `auth.oauth_login` · `auth.oauth_link` · `auth.oauth_register` | `provider`, `email` |
| `user.update_profile` | `changes` (`name_prefix`, `first_name`, `last_name`, `phone`, `avatar_url`) · มาจาก `PUT /me`, `POST /me/avatar` หรือ `DELETE /me/avatar` |
| `user.change_password` | `first_set` (true = บัญชี OAuth ตั้งรหัสครั้งแรก) |
| `user.change_password_failed` | `reason` = `wrong_password` · `rate_limited`, `sessions_revoked` (true = ผิดครบเพดาน refresh token ทุกใบถูกเพิกถอน) · เพิ่ม 2026-12-15 ดู AC-29 |
| `admin.create` | `email`, `name`, `branch_id` |
| `admin.update` | `email`, `is_active`, `from_branch_id`, `to_branch_id`, `password_reset`, `changes` |
| `admin.unassign` | `email`, `name` (ของผู้ดูแลที่ถูกปลด), `from_branch_id`, `reason` |
| `admin.delete` | `email`, `name`, `branch_id` |

- ล็อกอินผิด (รวมถูกจำกัดจำนวนครั้งและบัญชีใช้งานไม่ได้) → บันทึก `auth.login_failed` · อีเมลตรงกับบัญชี → ผู้กระทำคือบัญชีนั้น สาขาของบันทึกคือสาขาของบัญชีนั้น · ไม่ตรง → `actor_id` และ `actor_role` เป็น null
- ออกจากระบบด้วย refresh token ที่ยังใช้ได้ → บันทึก `auth.logout` ผู้กระทำคือเจ้าของ token · token ว่าง ใช้ไม่ได้ หรือถูกเพิกถอนแล้ว → ไม่มีบันทึก
