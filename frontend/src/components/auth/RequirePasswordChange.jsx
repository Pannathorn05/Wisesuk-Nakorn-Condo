import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useAuthState";
import { getHomePathForRole, isAdminRole } from "../../utils/roleRoutes";

// บัญชีผู้ดูแลที่ต้องเปลี่ยนรหัสก่อนใช้งาน (ได้รหัสตั้งต้น / ถูก superadmin รีเซ็ต) — ใช้ร่วมกับ sidebar และหน้าโปรไฟล์ (FE-109)
export function isPasswordChangeRequired(user) {
  return user?.must_change_password === true && isAdminRole(user.role);
}

// ปลายทางเมื่อบัญชีผู้ดูแลยังมีธง must_change_password (FE-108)
// คืน path ที่ต้องพาไป หรือ null = อยู่หน้าเดิมได้
// - ธงไม่ใช่ true / ไม่ใช่ผู้ดูแล → null (บัญชีปกติใช้งานได้ตามเดิม)
// - อยู่หน้าเปลี่ยนรหัสของตัวเองแล้ว (/{role}/profile?tab=password) → null
// - หน้าอื่นทุกหน้าในโซนผู้ดูแล รวม /{role}/profile แท็บข้อมูล → /{role}/profile?tab=password
export function passwordChangeRedirect(user, pathname, search = "") {
  if (!isPasswordChangeRequired(user)) return null;
  const profilePath = `${getHomePathForRole(user.role)}/profile`;
  const onProfile = pathname.replace(/\/+$/, "") === profilePath;
  if (onProfile && new URLSearchParams(search).get("tab") === "password") return null;
  return `${profilePath}?tab=password`;
}

// ตัวกัน route ในโซนผู้ดูแล (FE-108) — ซ้อนอยู่ใต้ AdminShell เพื่อให้ sidebar ยังแสดง (Logout ได้)
// บัญชีที่ได้รหัสตั้งต้น / ถูกรีเซ็ตรหัส ต้องเปลี่ยนรหัสก่อนเข้าหน้าอื่น (AC-48, ปิดช่องว่าง AC-37)
// อ่านธงจาก user ใน authStorage (มากับผลล็อกอินเสมอ) → reload แล้วยังกันได้ · เปลี่ยนรหัสสำเร็จ backend ปลดธง
// และเพิกถอน token → ต้องล็อกอินใหม่ ได้ user ที่ธงเป็น false
// ⚠ กันแค่ฝั่งหน้าเว็บ — ระบบหลังบ้านยังไม่ปฏิเสธ API เมื่อธงเป็น true (คำขออยู่ใน backlog ของ 003-profile)
export function RequirePasswordChange() {
  const location = useLocation();
  const user = useCurrentUser();
  const target = passwordChangeRedirect(user, location.pathname, location.search);

  if (target) return <Navigate to={target} replace />;
  return <Outlet />;
}
