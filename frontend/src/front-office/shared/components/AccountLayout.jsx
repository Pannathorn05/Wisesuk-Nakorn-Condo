import { ProfileSummaryCard, ProfileSummaryCardSkeleton } from "./ProfileSummaryCard";
import "./AccountLayout.css";

// โครงหน้าบัญชีสมาชิก (ภาพ 25–27) — หัวข้อ + การ์ดโปรไฟล์ซ้าย + เนื้อหาขวา
// ใช้ร่วมกันระหว่างหน้าข้อมูลส่วนตัว (16-member-profile.md) และหน้าประวัติการจอง (17-member-bookings.md)
// GET /me พัง → แสดง error + ลองใหม่ในกรอบการ์ดเท่านั้น เนื้อหาด้านขวายังทำงานต่อได้
export function AccountLayout({
  title,
  subtitle,
  user,
  userLoading,
  userError,
  onRetryUser,
  bookingCount,
  bookingCountLoading,
  onAvatarChanged,
  children,
}) {
  let card;
  if (userLoading && !user) card = <ProfileSummaryCardSkeleton />;
  else if (userError && !user)
    card = (
      <aside className="profile-card">
        <div className="profile-card__error" role="alert">
          <p>{userError.message || "โหลดข้อมูลผู้ใช้ไม่สำเร็จ"}</p>
          {onRetryUser && (
            <button type="button" className="btn btn-outline" onClick={onRetryUser}>
              ลองใหม่
            </button>
          )}
        </div>
      </aside>
    );
  else
    card = (
      <ProfileSummaryCard
        user={user}
        bookingCount={bookingCount}
        bookingCountLoading={bookingCountLoading}
        onAvatarChanged={onAvatarChanged}
      />
    );

  return (
    <section className="section account-page">
      <div className="container">
        <header className="account-page__heading">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </header>
        <div className="account-page__grid">
          {card}
          <div className="account-page__main">{children}</div>
        </div>
      </div>
    </section>
  );
}
