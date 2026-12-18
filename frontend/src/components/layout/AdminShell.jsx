import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearTokens, getRefreshToken } from "../../utils/authStorage";
import { useCurrentUser } from "../../hooks/useAuthState";
import { isPasswordChangeRequired } from "../auth/RequirePasswordChange";
import { getRoleLabel } from "../../utils/activityLog";
import { logout as logoutRequest } from "../../api/authApi";
import { IconGrid, IconUsers, IconPin, IconLogs, IconLogout, IconCalendar, IconBed, IconUser } from "../icons/index";
import "./AdminShell.css";

// โครงหน้าโซนผู้ดูแลแบบมี sidebar (prototype หน้า 39 ภาพ 52 / หน้า 46 ภาพ 60) — layout ที่ 3 ของโปรเจกต์
// ต่อจาก GuestLayout (header เมนู + footer) และ AdminAuthLayout (header โลโก้อย่างเดียว)
// ใช้ร่วมกันทั้ง superadmin และ admin โดยเลือกชุดเมนูตาม role ของคนที่ login อยู่
//
// superadmin: ทั้ง 4 เมนูมีหน้าจริงแล้ว · ป้าย "Activity Log" ตามภาพ 58 (ภาพ 52 เขียนตัวเล็ก — ใช้ตามหัวข้อหน้า)
// admin (ภาพ 60): แดชบอร์ด + จัดการการจอง (ภาพ 61) + จัดการห้องพัก (ภาพ 62–64) + รายละเอียดสาขา (ภาพ 65–68) + สมาชิก (ภาพ 69–70) — มีหน้าจริงครบทั้ง 5 เมนูแล้ว
const MENU_BY_ROLE = {
  superadmin: [
    { to: "/superadmin", label: "แดชบอร์ด", Icon: IconGrid, end: true },
    { to: "/superadmin/staff", label: "จัดการผู้ดูแลระบบ", Icon: IconUsers },
    { to: "/superadmin/branches", label: "จัดการสาขา", Icon: IconPin },
    { to: "/superadmin/activity-logs", label: "Activity Log", Icon: IconLogs },
    { to: "/superadmin/profile", label: "ข้อมูลส่วนตัว", Icon: IconUser },
  ],
  admin: [
    { to: "/admin", label: "แดชบอร์ด", Icon: IconGrid, end: true },
    { to: "/admin/bookings", label: "จัดการการจอง", Icon: IconCalendar },
    { to: "/admin/rooms", label: "จัดการห้องพัก", Icon: IconBed },
    { to: "/admin/branch", label: "รายละเอียดสาขา", Icon: IconPin },
    { to: "/admin/members", label: "สมาชิก", Icon: IconUsers },
    { to: "/admin/profile", label: "ข้อมูลส่วนตัว", Icon: IconUser },
  ],
};

// ป้ายใต้ชื่อใน sidebar — ภาพ 60 เขียน "ผู้ดูแล" แต่ getRoleLabel("admin") คืน "Admin" ที่ใช้ประกอบ
// ข้อความกิจกรรมในแดชบอร์ด superadmin อยู่ จึงแยก label ของ sidebar ไว้ตรงนี้ ไม่แก้ตารางกลาง
const SIDEBAR_ROLE_LABELS = { admin: "ผู้ดูแล" };

export function AdminShell() {
  const navigate = useNavigate();
  // useCurrentUser: แก้ชื่อในหน้าข้อมูลส่วนตัวแล้วชื่อบน sidebar เปลี่ยนตามทันที
  const user = useCurrentUser();
  const menu = MENU_BY_ROLE[user?.role] || [];
  // FE-109: ต้องเปลี่ยนรหัสก่อน → เมนูอื่นจางกดไม่ได้ เหลือ "ข้อมูลส่วนตัว" + Logout (ตัวกัน route จริงคือ FE-108)
  const locked = isPasswordChangeRequired(user);

  // เหมือนปุ่ม logout ใน Header (FE-24): ยิงบอก backend แบบ best-effort แล้วเคลียร์ฝั่ง client เลย
  // ไม่รอผล เพราะ backend ตอบ 204 เสมอ และผู้ใช้ไม่ควรค้างถ้าเน็ตมีปัญหา
  function handleLogout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) logoutRequest(refreshToken).catch(() => {});
    clearTokens();
    navigate("/admin/login", { replace: true });
  }

  return (
    <div className="admin-shell">
      <aside className="admin-shell__sidebar">
        <div className="admin-shell__user">
          <strong>{[user?.first_name, user?.last_name].filter(Boolean).join(" ") || "ผู้ดูแลระบบ"}</strong>
          <span>{SIDEBAR_ROLE_LABELS[user?.role] || getRoleLabel(user?.role)}</span>
          {/* ภาพ 60: admin ผูกกับสาขาเดียว โชว์ชื่อสาขาใต้ role · superadmin ไม่มี branch_name จึงไม่แสดงบรรทัดนี้ */}
          {user?.branch_name && <span className="admin-shell__branch">{user.branch_name}</span>}
        </div>

        <nav className="admin-shell__nav" aria-label="เมนูผู้ดูแลระบบ">
          {menu.map(({ to, label, Icon, end }) =>
            locked && !to.endsWith("/profile") ? (
              <span
                key={to}
                className="admin-shell__nav-link is-disabled"
                aria-disabled="true"
                title="ตั้งรหัสผ่านใหม่ก่อนจึงจะใช้เมนูนี้ได้"
              >
                <Icon width={20} height={20} />
                {label}
              </span>
            ) : (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `admin-shell__nav-link ${isActive ? "is-active" : ""}`}
              >
                <Icon width={20} height={20} />
                {label}
              </NavLink>
            )
          )}
        </nav>

        <button type="button" className="admin-shell__logout" onClick={handleLogout}>
          <IconLogout width={20} height={20} />
          Logout
        </button>
      </aside>

      <main className="admin-shell__content">
        <Outlet />
      </main>
    </div>
  );
}
