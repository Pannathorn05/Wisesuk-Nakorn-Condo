import { useRef, useState } from "react";
import { useFitText } from "../../../hooks/useFitText";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconCalendar, IconCheck } from "../../../components/icons/index";
import { displayName } from "../../layout/UserMenu";
import { avatarInitial, formatBookingCount, formatMemberSince } from "../utils/profileFormat";

// การ์ดโปรไฟล์ซ้าย (ภาพ 25–27, FE-82) — ใช้ร่วมกันระหว่างหน้าข้อมูลส่วนตัวและหน้าประวัติการจอง
// ไม่มีปุ่มกล้อง: สมาชิกยังไม่มี endpoint อัปโหลดรูป (Gap 2) · มี avatar_url (เช่นบัญชี OAuth) ก็แสดงรูป ไม่มี/โหลดไม่ได้ใช้ตัวอักษรแรก
export function ProfileSummaryCard({ user, bookingCount, bookingCountLoading }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(user?.avatar_url) && !imgFailed;
  const nameRef = useRef(null);
  const name = displayName(user);
  useFitText(nameRef, name);

  return (
    <aside className="profile-card">
      <div className="profile-card__avatar" aria-hidden="true">
        {showImage ? (
          <img src={user.avatar_url} alt="" onError={() => setImgFailed(true)} referrerPolicy="no-referrer" />
        ) : (
          avatarInitial(user)
        )}
      </div>
      <h2 className="profile-card__name" ref={nameRef} title={name}>
        {name}
      </h2>
      <p className="profile-card__email">{user?.email}</p>

      <dl className="profile-card__stats">
        <div className="profile-card__stat">
          <dt>
            <span className="profile-card__stat-icon">
              <IconCalendar width={14} height={14} />
            </span>
            เป็นสมาชิกมาตั้งแต่
          </dt>
          <dd>{formatMemberSince(user?.created_at)}</dd>
        </div>
        <div className="profile-card__stat">
          <dt>
            <span className="profile-card__stat-icon">
              <IconCheck width={14} height={14} />
            </span>
            จำนวนการจองทั้งหมด
          </dt>
          <dd>{bookingCountLoading ? <Skeleton width="4rem" height="0.9rem" /> : formatBookingCount(bookingCount)}</dd>
        </div>
      </dl>
    </aside>
  );
}

export function ProfileSummaryCardSkeleton() {
  return (
    <aside className="profile-card" aria-busy="true">
      <Skeleton width="128px" height="128px" radius="50%" style={{ margin: "0 auto" }} />
      <Skeleton width="60%" height="1.4rem" style={{ margin: "16px auto 0" }} />
      <Skeleton width="70%" height="0.9rem" style={{ margin: "8px auto 0" }} />
      <Skeleton height="0.9rem" style={{ marginTop: 32 }} />
      <Skeleton height="0.9rem" style={{ marginTop: 12 }} />
    </aside>
  );
}
