import { useSearchParams } from "react-router-dom";
import { ErrorState } from "../../components/common/ErrorState";
import { Skeleton } from "../../components/common/Skeleton";
import { apiErrorText } from "../shared/utils/apiErrorText";
import { useProfile, useMyBookingCount } from "./hooks/useProfile";
import { ProfileSummaryCard, ProfileSummaryCardSkeleton } from "./components/ProfileSummaryCard";
import { ProfileInfoForm } from "./components/ProfileInfoForm";
import { ChangePasswordForm } from "./components/ChangePasswordForm";
import "./ProfilePage.css";

const TABS = [
  { key: "info", label: "ข้อมูลส่วนตัว" },
  { key: "password", label: "เปลี่ยนรหัสผ่าน" },
];

// หน้าข้อมูลส่วนตัวของสมาชิก (docs/task/frontend/16-member-profile.md, prototype ภาพ 25–26)
// ไม่มีสถานะ empty: ผ่าน RequireRole(member) มาแล้ว GET /me ต้องมี user เสมอ — พังได้อย่างเดียวคือ error
export function ProfilePage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "password" ? "password" : "info";
  const { user, loading, error, refetch, setUser } = useProfile();
  const { count, loading: countLoading } = useMyBookingCount();

  function selectTab(key) {
    setParams(key === "info" ? {} : { tab: key }, { replace: true });
  }

  return (
    <section className="section profile-page">
      <div className="container">
        <header className="profile-page__heading">
          <h1>ข้อมูลส่วนตัว</h1>
          <p>จัดการข้อมูลส่วนตัว และความปลอดภัยของบัญชี</p>
        </header>

        {error && !loading ? (
          <ErrorState message={apiErrorText(error, {}, "โหลดข้อมูลส่วนตัวไม่สำเร็จ")} onRetry={refetch} />
        ) : (
          <div className="profile-page__grid">
            {loading || !user ? (
              <ProfileSummaryCardSkeleton />
            ) : (
              <ProfileSummaryCard user={user} bookingCount={count} bookingCountLoading={countLoading} />
            )}

            <div className="profile-page__main">
              <div className="profile-tabs" role="tablist" aria-label="หมวดข้อมูลส่วนตัว">
                {TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={tab === t.key}
                    className={`profile-tabs__btn ${tab === t.key ? "is-active" : ""}`}
                    onClick={() => selectTab(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {loading || !user ? (
                <div className="profile-panel" aria-busy="true">
                  <Skeleton height="3rem" />
                  <Skeleton height="3rem" style={{ marginTop: 20 }} />
                  <Skeleton height="3rem" style={{ marginTop: 20 }} />
                  <Skeleton width="40%" height="2.6rem" style={{ marginTop: 28 }} />
                </div>
              ) : tab === "password" ? (
                <ChangePasswordForm />
              ) : (
                <ProfileInfoForm key={user.id} user={user} onSaved={setUser} />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
