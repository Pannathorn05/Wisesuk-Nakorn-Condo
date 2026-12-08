import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ErrorState } from "../../components/common/ErrorState";
import { EmptyState } from "../../components/common/EmptyState";
import { Skeleton } from "../../components/common/Skeleton";
import { Pagination } from "../../components/common/Pagination";
import { BookingCard } from "../../components/booking/BookingCard";
import { apiErrorText } from "../shared/utils/apiErrorText";
import { useProfile } from "../shared/hooks/useProfile";
import { AccountLayout } from "../shared/components/AccountLayout";
import { useMyBookings, usePendingDetails, useRoomInfo } from "./hooks/useMyBookings";
import { getMemberBookingView, parsePage } from "./utils/memberBookingStatus";
import "./MyBookingsPage.css";

// หน้าประวัติการจองห้องพักของสมาชิก (docs/task/frontend/17-member-bookings.md, prototype ภาพ 27)
// ใบรอชำระ/ถูกปฏิเสธมีปุ่ม "แจ้งชำระเงิน" ไปหน้าชำระเงิน (18-member-booking-payment.md FE-96) · ยังไม่มีปุ่มยกเลิก
export function MyBookingsPage() {
  const [params, setParams] = useSearchParams();
  const page = parsePage(params.get("page"));
  const profile = useProfile();
  const { items, meta, loading, error, refetch } = useMyBookings(page);
  const details = usePendingDetails(items);
  const rooms = useRoomInfo(items);

  function goToPage(next) {
    setParams(next > 1 ? { page: String(next) } : {});
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ?page= เกินจำนวนหน้า (เช่นใบถูกยกเลิกจนหน้าหาย) → กลับหน้า 1 แทนการโชว์ empty ผิด ๆ (Gap 10)
  const outOfRange = !loading && !error && page > 1 && items.length === 0 && (meta?.total_items || 0) > 0;
  useEffect(() => {
    if (outOfRange) setParams({}, { replace: true });
  }, [outOfRange, setParams]);

  let content;
  if (loading || outOfRange) {
    content = (
      <div className="my-bookings__list" aria-busy="true">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height="150px" radius="16px" />
        ))}
      </div>
    );
  } else if (error) {
    content = <ErrorState message={apiErrorText(error, {}, "โหลดประวัติการจองไม่สำเร็จ")} onRetry={refetch} />;
  } else if (items.length === 0) {
    content = (
      <EmptyState message="คุณยังไม่มีประวัติการจอง">
        <Link to="/rooms" className="btn btn-primary">
          ค้นหาห้องพัก
        </Link>
      </EmptyState>
    );
  } else {
    content = (
      <>
        <div className="my-bookings__list">
          {items.map((b) => {
            const view = getMemberBookingView(b, details[b.id]);
            return (
              <BookingCard
                key={b.id}
                className="my-bookings__card"
                booking={b}
                room={rooms[b.room_id]}
                statusOverride={view.status}
                noAppointmentText="รอผู้ดูแลนัดหมาย"
                actions={
                  b.status === "pending_payment" && (
                    <Link to={`/bookings/${b.id}/payment`} className="btn btn-primary my-bookings__pay">
                      {view.rejected ? "ส่งหลักฐานใหม่" : "แจ้งชำระเงิน"}
                    </Link>
                  )
                }
                note={
                  (view.rejected || view.note) && (
                    <>
                      {view.rejected && (
                        <p className="my-bookings__reason">เหตุผล: {view.reason || "ไม่ได้ระบุ"}</p>
                      )}
                      {view.note && <p>{view.note}</p>}
                    </>
                  )
                }
              />
            );
          })}
        </div>
        {meta?.total_pages > 1 && <Pagination page={meta.page} totalPages={meta.total_pages} onChange={goToPage} />}
      </>
    );
  }

  return (
    <AccountLayout
      title="ประวัติการจองห้องพัก"
      subtitle="ทำรายการจอง และตรวจสอบสถานะการจองของคุณ"
      user={profile.user}
      userLoading={profile.loading}
      userError={profile.error}
      onRetryUser={profile.refetch}
      bookingCount={error ? null : meta?.total_items ?? null}
      bookingCountLoading={loading}
    >
      {content}
    </AccountLayout>
  );
}
