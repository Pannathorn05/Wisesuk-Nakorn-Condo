# Plan: Profile (หน้าเว็บ)

แผนเต็มก่อน implement อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md) · สรุปจากโค้ดจริง 2026-12-09 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- route `/profile` → `front-office/profile/ProfilePage.jsx` ครอบ `RequireRole` (member)
- layout + การ์ดซ้ายใช้ร่วมกับ `/bookings`: `front-office/shared/components/AccountLayout.jsx`, `ProfileSummaryCard.jsx`, `shared/hooks/useProfile.jsx`
- แท็บข้อมูลส่วนตัว `components/ProfileInfoForm.jsx` · แท็บรหัสผ่าน `components/ChangePasswordForm.jsx` · กฎ validate `utils/profileValidation.js` (+ `profile.test.js`)
- API: `api/meApi.jsx` (`getMe`, `updateMe`, `changePassword`) · จำนวนการจองจาก `meta.total_items` ของ `GET /bookings?page_size=1`
- คำนำหน้าชื่อ: `utils/namePrefix.js` + `components/auth/AuthSelect.jsx` (ใช้ร่วมกับหน้าสมัครสมาชิกและฟอร์มผู้ดูแล)
- รูปโปรไฟล์: `front-office/shared/components/ProfileAvatar.jsx` (แสดงรูป + ปุ่มกล้องเมื่อส่ง `onChanged`) · `api/meApi.jsx` `uploadAvatar` (`POST /me/avatar` field `image`) · กฎไฟล์ `utils/imageUpload.js` · ส่ง `onAvatarChanged` ผ่าน `AccountLayout` → `ProfileSummaryCard` เฉพาะหน้า `/profile`
- ชื่อในการ์ดอยู่บรรทัดเดียว: `hooks/useFitText.jsx` ย่อขนาดตัวอักษรตามความกว้าง ต่ำสุด 14px แล้วตัดด้วย …
