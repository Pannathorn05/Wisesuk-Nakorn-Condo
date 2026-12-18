# 01 User (หน้าเว็บ)

หน้าที่เกี่ยวกับบัญชีผู้ใช้: สมัครและเข้าสู่ระบบ โปรไฟล์ จัดการผู้ดูแล รายชื่อสมาชิก และแจ้งเตือน · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/01-user](../../../backend/docs/01-user/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [002-authentication](002-authentication/) | `/login`, `/register`, `/admin/login` + guard + เมนูผู้ใช้ | 36, 37, 43, 44 | FE-21–FE-29, FE-98 | FE-21–FE-29, FE-98 เสร็จ · AC-43, AC-44 ยังไม่ทำ |
| [003-profile](003-profile/) | `/profile` | 48 | FE-81–FE-85, FE-100, FE-102 – FE-110 | เสร็จถึง FE-107 (ยังไม่ตรวจในเบราว์เซอร์) · บังคับเปลี่ยนรหัส FE-108 – FE-110 แตก task แล้ว ยังไม่เริ่ม |
| [004-staff-management](004-staff-management/) | `/superadmin/staff` | 39 | FE-35–FE-39, FE-99, FE-111 | เสร็จ · FE-111 รีเซ็ตรหัสผ่าน เสร็จ (รอตรวจกับระบบหลังบ้านจริงใน FE-110) |
| [005-members](005-members/) | `/admin/members` | 50 | FE-77–FE-80 | เสร็จ |
| [006-notifications](006-notifications/) | กระดิ่งใน header | 47 | — | มีกระดิ่ง + อ่านทั้งหมด · ยังไม่ครบ AC-47 |

001-user-permissions ไม่มีส่วนหน้าเว็บ (สิทธิ์ตรวจที่ระบบหลังบ้าน)

## ขอบเขตโค้ด
`src/api/authApi.jsx`, `src/api/superadminApi.jsx`, `src/api/meApi.jsx`, `src/api/adminApi.jsx` (ส่วนสมาชิก), `src/utils/authStorage.jsx`, `src/utils/authValidation.jsx`, `src/utils/roleRoutes.jsx`, `src/hooks/useAuthState.jsx`, `src/components/auth/`, `src/front-office/auth/`, `src/front-office/layout/` (UserMenu, NotificationBell, LogoutConfirmModal), `src/pages/admin/AdminLogin/`, `src/pages/superadmin/Staff/`, `src/pages/admin/Members/`
