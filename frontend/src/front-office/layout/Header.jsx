import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { IconBuilding, IconMenu, IconClose } from "../../components/icons/index";
import { useAuthState, useCurrentUser } from "../../hooks/useAuthState";
import { logout as logoutRequest } from "../../api/authApi";
import { clearTokens, getRefreshToken } from "../../utils/authStorage";
import { UserMenu, userMenuLinks } from "./UserMenu";
import { displayName } from "../../utils/userDisplay";
import { NotificationBell } from "./NotificationBell";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import "./Header.css";
import "./UserMenu.css";

const NAV_LINKS = [
  { to: "/", label: "หน้าหลัก", end: true },
  { to: "/branches", label: "สาขาของเรา" },
  { to: "/rooms", label: "ค้นหาห้องพัก" },
  { to: "/contact", label: "ติดต่อเรา" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const loggedIn = useAuthState();
  // useCurrentUser re-render ทุก auth event (รวมตอนแก้ชื่อในหน้าข้อมูลส่วนตัว) ชื่อบน Header จึงเปลี่ยนทันที
  const user = useCurrentUser();
  const navigate = useNavigate();

  // best-effort — backend ตอบ 204 เสมอไม่ว่า token จะใช้ได้หรือไม่ (docs/openapi.yaml) เลยไม่ต้องรอ/
  // เช็คผลลัพธ์ก่อนเคลียร์ token ฝั่ง client จะได้ไม่ทำให้ผู้ใช้ค้างรอถ้าเน็ตหลุดตอนกด logout
  function handleLogout() {
    const refreshToken = getRefreshToken();
    if (refreshToken) logoutRequest(refreshToken).catch(() => {});
    clearTokens();
    setMenuOpen(false);
    setConfirmLogout(false);
    navigate("/");
  }

  // ภาพ 24: กด "ออกจากระบบ" แล้วมี modal ยืนยันก่อน
  const askLogout = () => {
    setMenuOpen(false);
    setConfirmLogout(true);
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <NavLink to="/" className="site-header__brand" onClick={() => setMenuOpen(false)}>
          <IconBuilding className="site-header__brand-icon" width={32} height={32} />
          <span className="site-header__brand-text">
            <strong>วิเศษสุขนครคอนโด</strong>
            <small>และหอพักในเครือ</small>
          </span>
        </NavLink>

        <nav className={`site-header__nav ${menuOpen ? "is-open" : ""}`} aria-label="เมนูหลัก">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `site-header__nav-link ${isActive ? "is-active" : ""}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}

          <div className="site-header__nav-auth">
            {loggedIn ? (
              // จอแคบ: เมนูชื่อผู้ใช้กางเป็นรายการในเมนูหลักเลย (dropdown ซ้อนในเมนูมือถือใช้ยาก)
              <div className="site-header__member">
                <span className="site-header__member-name">{displayName(user)}</span>
                {userMenuLinks(user?.role).map((l) => (
                  <Link key={l.to} to={l.to} className="site-header__member-link" onClick={() => setMenuOpen(false)}>
                    {l.label}
                  </Link>
                ))}
                <button type="button" className="site-header__member-link user-menu__item--danger" onClick={askLogout}>
                  ออกจากระบบ
                </button>
              </div>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-outline" onClick={() => setMenuOpen(false)}>
                  เข้าสู่ระบบ
                </NavLink>
                <NavLink to="/register" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
                  สมัครสมาชิก
                </NavLink>
              </>
            )}
          </div>
        </nav>

        {/* กระดิ่งมีตัวเดียวใช้ทั้ง desktop และมือถือ (เดิม render 2 ตัว → ยิง /me/notifications ซ้ำ 2 ครั้ง และตัวเลขไม่ sync)
            วางก่อนเมนูชื่อ: desktop อยู่ซ้ายปุ่มชื่อ · มือถือเมนูชื่อถูกซ่อน กระดิ่งยังอยู่บน header ข้างปุ่มเมนู */}
        {loggedIn && (
          <div className="site-header__bell">
            <NotificationBell />
          </div>
        )}

        <div className="site-header__auth-desktop">
          {loggedIn ? (
            <UserMenu user={user} onLogout={askLogout} />
          ) : (
            <>
              <NavLink to="/login" className="btn btn-outline">
                เข้าสู่ระบบ
              </NavLink>
              <NavLink to="/register" className="btn btn-primary">
                สมัครสมาชิก
              </NavLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="site-header__toggle"
          aria-label={menuOpen ? "ปิดเมนู" : "เปิดเมนู"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <IconClose /> : <IconMenu />}
        </button>
      </div>
      {confirmLogout && <LogoutConfirmModal onCancel={() => setConfirmLogout(false)} onConfirm={handleLogout} />}
    </header>
  );
}
