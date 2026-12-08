# Changelog: Staff management (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/01-user/004-staff-management/CHANGELOG.md)

## 2026-12-08 — FE-99 คำนำหน้าชื่อในฟอร์มผู้ดูแล
- `StaffFormModal` มี dropdown คำนำหน้าชื่อบนสุด · เพิ่ม = บังคับ (ระบบหลังบ้านตอบ 422 ถ้าไม่ส่ง) · แก้ = ส่งเฉพาะเมื่อเลือก · ใช้ `utils/namePrefix.js` จาก FE-98
- ตรวจ: test 101/101 · `CI=true` build ผ่าน · ยังไม่ได้ลองเพิ่มผู้ดูแลจริงในเบราว์เซอร์

## 2026-10-16 — ย้ายเอกสารมา frontend/docs
- spec AC-39 และ FE-35–FE-39 ย้ายมาจาก `docs/SPEC.md` และ `docs/Task-FE/08-superadmin-staff.md`

## 2026-10-15 — BUG-AUDIT พบข้อความยืนยันลบผิด (F-M2)
- `ConfirmDeleteModal.jsx` บอก "ลบถาวร กู้คืนไม่ได้" แต่ระบบหลังบ้านเป็น soft delete แล้ว (migration 0007) — สมัยทำหน้านั้นระบบหลังบ้านยังลบจริง · ยังไม่ได้แก้ (ดู [backlog](backlog.md))

## 2026-09-22 — FE-35–FE-39 เสร็จ
- ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว
- `api/superadminApi.jsx` (listStaff/listAllBranches/createStaff/updateStaff/deleteStaff) + `hooks/useStaffList.js` (ยิง staff + branches คู่กันด้วย Promise.all → loading/error/refetch ชุดเดียวคุมทั้งหน้า และคำนวณ "สาขาที่ยังว่าง" ให้)
- `pages/superadmin/Staff/` — `StaffPage` (ตาราง 4 คอลัมน์ + badge Superadmin + ปุ่มลบไม่ขึ้นในแถวที่ลบไม่ได้), `StaffFormModal` (ใช้ร่วมกันทั้งเพิ่ม/แก้ไข), `ConfirmDeleteModal`
- 🔴 เจอ spec ไม่ตรงกับโค้ด backend: `docs/openapi.yaml` เขียนว่า `DELETE /superadmin/staff/{id}` เป็น "soft delete" แต่โค้ดจริง (`account/repository.go`) คือ `DELETE FROM users ...` = ลบถาวร → แก้ข้อความ confirm ให้บอกตามจริงว่าลบถาวรกู้คืนไม่ได้ (ภายหลังระบบหลังบ้านเปลี่ยนเป็น soft delete ดูหัวข้อ 2026-10-15)
- ตรวจด้วย browser จริงกับ backend จริงครบทุก flow: ตาราง 4 แถวตรงกับ API · เพิ่มตอนทุกสาขาเต็ม → ปุ่มบันทึก disabled + เตือนล่วงหน้า (ไม่ปล่อยให้เจอ 422) · แก้ไข superadmin → ไม่มีกล่องสาขาและ payload ไม่มี `branch_id` · client validation (เบอร์โทร 9-10 หลัก) · confirm แล้วกดยกเลิก → ไม่มี DELETE ถูกยิง · **วงจร CRUD เต็ม: ลบ admin → สาขาว่าง 1 → เพิ่มคนใหม่สำเร็จ (4 แถว) → ลบบัญชีทดสอบ** · E2E ครบ 4 สถานะ (loading/empty/error+ปุ่มลองใหม่/success) · ไม่มี console error
- ข้อมูล seed ถูกกู้คืนเรียบร้อยหลังทดสอบด้วย `docker compose run --rm seed` — ยืนยันว่า `adminpracha@wisetsuk.com` กลับมาอยู่ brn-001 และ login ได้ตามเดิม
- `npm test` ผ่าน (2/2), `npm run build` ไม่มี warning, `eslint` สะอาด, responsive 390/820/1440px ไม่มี horizontal scroll (ตารางเลื่อนแนวนอนในกรอบตัวเองบนจอแคบ, modal พอดีจอ), ไม่มีไฟล์ backend ถูกแก้
