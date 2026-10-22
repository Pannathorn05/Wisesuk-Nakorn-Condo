# Changelog: Activity log (ระบบหลังบ้าน)

ใหม่สุดอยู่บน · ฝั่งหน้าเว็บอยู่ที่ [frontend/docs](../../../../frontend/docs/05-reporting/002-activity-log/CHANGELOG.md)

## 2026-10-22 — บันทึกละเอียดขึ้น (A–D ดู [changes](changes/README.md))
- A+B: ทุกการกระทำมี detail ตามตารางใน spec และ `changes` ค่าก่อน/หลัง · helper `audit.Changes`
- C: migration `0010_activity_log_detail.sql` เพิ่ม `user_agent`, `request_id` (CHECK ความยาว) · `middleware.RequestID` ฝาก `RequestMeta` ใน context · `GET /admin/activity-logs` ส่งสองช่องนี้
- D: `auth.login_failed` (5 เหตุผล) และ `auth.logout` · `actor_role` เป็น null ได้เฉพาะ `auth.login_failed` (CHECK `activity_logs_role_required`) · `Service.Logout` รับ ip เพิ่ม
- `docs/openapi.yaml`: `ActivityAction` 32 ค่า (เพิ่ม `admin.unassign` ที่ตกไป) · `ActivityLog` เพิ่ม `user_agent`, `request_id` · `actor_role` nullable
- เทส: `modules/{account,booking,branch,room}/activity_detail_test.go`, `account/activity_auth_test.go`, `reporting/activity_meta_test.go`, `shared/audit/changes_test.go` · helper `testsupport.LastActivity` / `CountActivity` / `RequireDetail` / `Change`
- ตรวจ: CHECK ผ่าน · `go test ./... -count=1` เขียวทั้งหมด (`-race` รันไม่ได้บนเครื่องนี้เพราะไม่มี cgo)

## 2026-10-16 — ย้ายเอกสารมา backend/docs
- spec AC-13 และ T-68, T-69 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-BE/05-reporting.md`
- `docs/TASKS.md` เก่า Phase 7 (enum 23 action + ค่า `system` ใน `actor_role`) ไม่มีบันทึกว่าเสร็จ · ตรวจ 2026-10-16 `user_role` ยังไม่มี `system`
