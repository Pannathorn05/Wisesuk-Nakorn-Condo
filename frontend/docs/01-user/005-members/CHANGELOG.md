# Changelog: Members (หน้าเว็บ)

ใหม่สุดอยู่บน · รวบรวมจาก `docs/Task-FE/README.md` (ส่วน "สถานะการ implement") · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs](../../../../backend/docs/01-user/005-members/CHANGELOG.md)

## 2026-10-16 — ย้ายเอกสารมา frontend/docs และเพิ่ม AC-50
- FE-77–FE-80 ย้ายมาจาก `docs/Task-FE/15-admin-members.md`
- เพิ่ม AC-50 หน้าสมาชิกของ admin สาขา (เขียนจากโค้ดจริง)

## 2026-10-15 — FE-77–FE-80 เสร็จ
- ขยายขอบเขตใน `docs/c.md` ข้อ 5 และ `.claude/CLAUDE.md` แล้ว · **โซน admin ไม่มีหน้า placeholder เหลือ** (เอา `ADMIN_PLACEHOLDERS` ออกจาก `AppRoutes` แล้ว) · **ยังห้ามทำ**: หน้า Member (สมาชิกฝั่งผู้ใช้) และ booking flow เต็มรูปแบบหลัง login
- `api/adminApi.jsx` → `listMembers`, `listMemberBookings` · `hooks/useAdminMembers.js` (`useAdminMembers`, `useMemberBookings` สะสมหน้าสำหรับ "โหลดเพิ่ม", `useRoomLookup` map `room_id` → อาคาร/ชั้น จาก `/admin/rooms` ครั้งเดียว พังแล้วคืน `{}` ไม่ทำให้ modal พัง)
- `pages/admin/Members/` — `AdminMembersPage` (ช่องค้นหา + ตาราง 5 คอลัมน์ + `Pagination` ใช้สไตล์ของหน้า Activity Log), `MemberBookingsModal` (การ์ดตามภาพ 70 + `SlipModal` เดิมซ้อนบน)
- ตรวจด้วย browser จริง (Playwright) กับ backend จริง **48 จุด ผ่านครบ 2 รอบติดกัน** และยืนยันด้วย dump ว่าการเทส**ไม่เขียนข้อมูลเลย** (หน้าอ่านอย่างเดียว):
  ทุกเมนู admin เป็นหน้าจริง · ตาราง 3 คนตรง curl (เบอร์ว่าง = `-`) · ค้นหา (พิมพ์รัวยิงครั้งเดียว, รีโหลด/back, ค้นไม่เจอ + ล้างคำค้น) ·
  pagination (เขียน `page_size=2` ทับ), `?page=abc` · loading / 500 + ลองใหม่ / 400 + ล้างคำค้น / 401 / empty ·
  **modal**: การ์ด 4 ใบตรง curl ไม่มีใบสาขาอื่น, อาคาร/ชั้นตรง `/admin/rooms`, นัด `20-10-2026 10:30`, "ยังไม่ได้นัด", วันเข้า–ออก + จำนวนคืน, ยอด + รวม,
  ผู้เข้าพัก + ฉุกเฉิน (มารดา), badge ครบ 4 สถานะ, ดูสลิปเฉพาะใบที่มีสลิปและรูปตรง `slip_url`, `/admin/rooms` พังแล้วการ์ดยังครบ (อาคาร/ชั้น `-`),
  loading / 500 + ลองใหม่ / 400, empty 2 แบบ (จองแต่สาขาอื่น / ไม่เคยจอง), โหลดเพิ่ม (`page_size=1`) ครบ 4 ใบไม่ซ้ำ, ปิดได้ 3 ทาง ·
  admin บางแคเห็นสมาชิก 3 คนเหมือนกัน แต่ประวัติเห็นแค่ใบสาขาบางแค · responsive 390/820/1440px ทั้งหน้า modal และสลิปซ้อน · ไม่มี console/page error
- **ข้อมูลทดสอบถูกคืนค่าแล้ว**: ใบจอง/payment/notification = 0, activity log = 4, ไฟล์สลิป = 0, sequence ทั้งหมดรวม `booking_code_seq` กลับเป็นยังไม่ถูกใช้, ตาราง `rooms` ตรงกับ baseline ทุกแถว**รวม `updated_at`**
- `npm test` ผ่าน (26/26), `npm run build` (CI) ไม่มี warning, `eslint` สะอาด, ไม่มีไฟล์ backend ถูกแก้
