import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useClickOutside } from "../../hooks/useClickOutside";
import { getHomePathForRole, isAdminRole } from "../../utils/roleRoutes";
import { IconChevronDown } from "../../components/icons/index";
import { avatarInitial, displayName } from "../../utils/userDisplay";

// รายการในเมนูชื่อผู้ใช้ (prototype ภาพ 23) — หน้าปลายทางของสมาชิกยังไม่อยู่ในขอบเขต (docs/c.md ข้อ 5) เป็น placeholder ไปก่อน
// ผู้ดูแลที่เปิดหน้า Guest ทิ้งไว้ ไม่มีหน้าสมาชิก → แสดงทางกลับระบบผู้ดูแลแทน
export function userMenuLinks(role) {
  if (isAdminRole(role)) {
    const home = getHomePathForRole(role);
    return [
      { to: home, label: "ระบบผู้ดูแล" },
      { to: `${home}/profile`, label: "ข้อมูลส่วนตัว" },
    ];
  }
  return [
    { to: "/bookings", label: "ประวัติการจอง" },
    { to: "/profile", label: "ข้อมูลส่วนตัว" },
  ];
}

// รูปโปรไฟล์วงกลมเล็กในปุ่มชื่อ — มี avatar_url และโหลดได้ → รูป
// ไม่มี / โหลดไม่ได้ → วงกลมน้ำตาล + ตัวอักษรแรกของชื่อ แบบเดียวกับการ์ดโปรไฟล์ (ผู้ใช้ขอ 2026-12-15 แทนไอคอนคน)
function UserMenuAvatar({ user }) {
  const url = user?.avatar_url;
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);

  if (!url || failed)
    return (
      <span className="user-menu__avatar user-menu__avatar--initial" aria-hidden="true">
        {avatarInitial(user)}
      </span>
    );
  return (
    <img
      src={url}
      alt=""
      className="user-menu__avatar"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

// ปุ่มชื่อผู้ใช้ + dropdown (ภาพ 23): ไอคอนคน · ชื่อ · ลูกศร (ชี้ขึ้นตอนเปิด) → ประวัติการจอง / ข้อมูลส่วนตัว / ── / ออกจากระบบ (แดง)
export function UserMenu({ user, onLogout }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  useClickOutside(ref, () => setOpen(false), open);

  return (
    <div className="user-menu" ref={ref}>
      <button
        type="button"
        className={`user-menu__btn ${open ? "is-open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <UserMenuAvatar user={user} />
        <span className="user-menu__name">{displayName(user)}</span>
        <IconChevronDown width={16} height={16} className="user-menu__chevron" />
      </button>
      {open && (
        <div className="user-menu__panel" role="menu">
          {userMenuLinks(user?.role).map((l) => (
            <Link key={l.to} to={l.to} role="menuitem" className="user-menu__item" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <hr className="user-menu__divider" />
          <button
            type="button"
            role="menuitem"
            className="user-menu__item user-menu__item--danger"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            ออกจากระบบ
          </button>
        </div>
      )}
    </div>
  );
}
