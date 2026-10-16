# Frontend: routing และ layout (FE-01)

ย้ายจาก `docs/Task-FE/01-homepage.md` เมื่อ 2026-10-16 (เนื้อหาเขียนย้อนจากโค้ดจริงเมื่อ 2026-10-04)
อ้างอิง spec: AC-31, AC-42
อ้างอิงหน้าจอ: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 1 รูปภาพที่ 1–2

## ไฟล์ (ตรวจ 2026-10-16)
- `frontend/src/routes/AppRoutes.jsx` — route ทั้งระบบ
- layout 3 แบบ:
  - `front-office/layout/GuestLayout.jsx` — Header + `<Outlet/>` + Footer ทุก route ของผู้ใช้ทั่วไป
  - `components/layout/AdminAuthLayout.jsx` + `AuthHeader.jsx` — หน้าเข้าสู่ระบบผู้ดูแล (โลโก้อย่างเดียว ไม่มี footer)
  - `components/layout/AdminShell.jsx` — sidebar ซ้าย + `<Outlet/>` ขวา เมนูตามบทบาท
- `front-office/layout/Header.jsx`, `Footer.jsx` — ย้ายมาจาก `components/layout/` เมื่อ 2026-10-16 (ชื่อไฟล์ในเนื้อหาด้านล่างเป็นตำแหน่งเดิม)
- `components/auth/RequireRole.jsx` — กัน route ตามบทบาท
- `front-office/shared/components/ComingSoonPage.jsx` — หน้ากำลังพัฒนาสำหรับ route ที่ยังไม่ทำ

---

**FE-01 · Layout: Header + Footer** ✅
- ทำจริง: `GuestLayout` ห่อทุก route Guest · `Header` — nav 4 เมนู active ตาม route (`NavLink`, หน้าหลักใช้ `end`), ปุ่ม auth แยกชุด desktop กับในเมนู mobile,
  hamburger ที่ ≤900px ปิดเมนูเองเมื่อกดลิงก์, login อยู่ → ปุ่ม "ออกจากระบบ" (ยิง logout แบบ best-effort แล้วล้าง token กลับหน้าแรก) ·
  `Footer` — โลโก้, เมนู, รายชื่อสาขา (ลิงก์ slug), ติดต่อเรา (LINE สาขาแรก + เบอร์ทุกสาขา), ลิขสิทธิ์ปีปัจจุบัน
- DoD (ผ่าน): loading = skeleton 3 บรรทัดในคอลัมน์สาขา · empty = "ยังไม่มีสาขาที่เปิดให้บริการ" · error = ข้อความ + ปุ่มลองใหม่ (คอลัมน์สาขา) · success = ชื่อ/เบอร์ตรง API ·
  nav ทุกลิงก์ไปหน้าจริง · `App.test.js` ตรวจเมนู 4 รายการ
- ค้าง: Footer คอลัมน์ "ติดต่อเรา" ตอน error ไม่แสดงอะไรเลย (ดู [backlog](../backlog.md))
- หมายเหตุ: ปุ่ม "ออกจากระบบ" ใน Header ถูกแทนด้วยเมนูชื่อผู้ใช้ + กระดิ่งแจ้งเตือนเมื่อ 2026-10-15 (บันทึกใน 01-user)

## Section map ของ Header และ Footer — prototype เทียบกับสิ่งที่ทำจริง

| Section | prototype | ทำจริง |
|---|---|---|
| Header | โลโก้ + nav 4 เมนู + ปุ่ม "เข้าสู่ระบบ"/"สมัครสมาชิก" | ตรง · โลโก้เป็นไอคอนตึก (`IconBuilding`) + "วิเศษสุขนครคอนโด / และหอพักในเครือ" · ⚠️ login อยู่จะเหลือปุ่ม "ออกจากระบบ" ปุ่มเดียว (เพิ่มใน FE-24) |
| Footer | โลโก้, เมนู, รายชื่อสาขา, ติดต่อเรา (LINE, เบอร์ต่อสาขา), ลิขสิทธิ์ | ตรง · ⚠️ LINE แสดง `line_id` ของ**สาขาแรก**เป็นข้อความ (ไม่ใช่ลิงก์) · ลิขสิทธิ์ใช้ปีปัจจุบันจากเครื่อง |
