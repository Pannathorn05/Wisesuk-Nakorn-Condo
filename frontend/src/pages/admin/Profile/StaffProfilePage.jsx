import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAsync } from "../../../hooks/useAsync";
import { getMe } from "../../../api/meApi";
import { apiErrorText } from "../../../utils/apiErrorText";
import { getRoleLabel } from "../../../utils/activityLog";
import { displayName } from "../../../utils/userDisplay";
import { ErrorState } from "../../../components/common/ErrorState";
import { Skeleton } from "../../../components/common/Skeleton";
import { ProfileAvatar } from "../../../components/profile/ProfileAvatar";
import { ProfileInfoForm } from "../../../components/profile/ProfileInfoForm";
import { ChangePasswordForm } from "../../../components/profile/ChangePasswordForm";
import { ProfileTabs, tabFromParams } from "../../../components/profile/ProfileTabs";
import { isPasswordChangeRequired } from "../../../components/auth/RequirePasswordChange";
import { useCurrentUser } from "../../../hooks/useAuthState";
import "./StaffProfilePage.css";

const ROLE_LABELS = { admin: "ผู้ดูแล" }; // ตรงกับป้ายใต้ชื่อใน sidebar (ภาพ 60)

// หน้าข้อมูลส่วนตัวของผู้ดูแล — ใช้ทั้ง /admin/profile และ /superadmin/profile (FE-104)
// ไม่มีใน prototype: ผู้ใช้สั่งเพิ่ม (2026-12-15) เพื่อให้ผู้ดูแลตั้งรูปโปรไฟล์/แก้ชื่อ/เปลี่ยนรหัสผ่านได้
// ใช้ฟอร์มชุดเดียวกับ /profile ของสมาชิก ต่างกันที่:
// - ไม่มี "จำนวนการจอง" (GET /bookings ใช้ได้เฉพาะสมาชิก)
// - superadmin ล็อกช่องเบอร์ (เบอร์บริษัท 02-872-7800) · admin ใช้กฎ 10 หลักเหมือนสมาชิก
// - เปลี่ยนรหัสผ่านสำเร็จ → /admin/login
// โหมดบังคับเปลี่ยนรหัส (FE-109 · ธง must_change_password): เปลี่ยนรหัสได้อย่างเดียว — ไม่มีแท็บ ไม่มีปุ่มกล้อง + กล่องแจ้ง
// อ่านธงจาก user ใน authStorage ตัวเดียวกับตัวกัน route (FE-108) ให้สองฝั่งตัดสินตรงกันเสมอ
export function StaffProfilePage() {
  const [params, setParams] = useSearchParams();
  const forced = isPasswordChangeRequired(useCurrentUser());
  const tab = forced ? "password" : tabFromParams(params);
  const { data, loading, error, refetch } = useAsync((signal) => getMe(signal).then((res) => res.data));
  const [saved, setSaved] = useState(null);

  useEffect(() => setSaved(data), [data]);
  const user = saved || data;

  function selectTab(key) {
    setParams(key === "info" ? {} : { tab: key }, { replace: true });
  }

  let content;
  if (loading && !user) {
    content = (
      <div className="staff-profile__grid" aria-busy="true">
        <Skeleton height="280px" radius="16px" />
        <Skeleton height="360px" radius="16px" />
      </div>
    );
  } else if (error && !user) {
    content = <ErrorState message={apiErrorText(error, {}, "โหลดข้อมูลส่วนตัวไม่สำเร็จ")} onRetry={refetch} />;
  } else {
    content = (
      <div className="staff-profile__grid">
        <aside className="staff-profile__card">
          <ProfileAvatar user={user} onChanged={forced ? undefined : setSaved} />
          <h2 className="staff-profile__name">{displayName(user, "ผู้ดูแลระบบ")}</h2>
          <p className="staff-profile__email">{user?.email}</p>
          <p className="staff-profile__role">
            {ROLE_LABELS[user?.role] || getRoleLabel(user?.role)}
            {user?.branch_name ? ` · ${user.branch_name}` : ""}
          </p>
        </aside>

        <div className="staff-profile__main">
          {forced ? (
            <div className="staff-profile__forced" role="alert">
              <strong>บัญชีนี้ยังใช้รหัสผ่านตั้งต้น</strong>
              <p>กรุณาตั้งรหัสผ่านใหม่ก่อนเริ่มใช้งาน เมนูอื่นจะใช้งานได้หลังเปลี่ยนรหัสผ่านและเข้าสู่ระบบใหม่</p>
            </div>
          ) : (
            <ProfileTabs tab={tab} onSelect={selectTab} />
          )}
          {tab === "password" ? (
            <ChangePasswordForm
              loginPath="/admin/login"
              currentPasswordHint={forced ? "คือรหัสที่ได้รับจากหัวหน้าผู้ดูแลระบบ" : undefined}
            />
          ) : (
            <ProfileInfoForm key={user.id} user={user} onSaved={setSaved} phoneLocked={user?.role === "superadmin"} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="staff-profile">
      <div className="staff-profile__head">
        <h1>ข้อมูลส่วนตัว</h1>
        <p>จัดการข้อมูลส่วนตัว และความปลอดภัยของบัญชี</p>
      </div>
      {content}
    </div>
  );
}
