import { Link } from "react-router-dom";
import { useAdminDashboard } from "../../../hooks/useAdminDashboard";
import { useLatestBookings, LATEST_BOOKINGS_LIMIT } from "../../../hooks/useLatestBookings";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { StatTile } from "../../../components/admin/StatTile";
import { IconDoor, IconClipboardClock } from "../../../components/icons/index";
import { todayThai } from "../../../utils/todayThai";
import {
  getBookingStatus,
  getStayTypeLabel,
  formatBookingDate,
  formatBookingAmount,
} from "../../../utils/bookingFormat";
import "../../superadmin/Staff/StaffPage.css";
import "../../../components/admin/BookingStatus.css";
import "./AdminDashboardPage.css";

// ข้อความจาก backend เป็นภาษาไทยอยู่แล้ว (เช่น 401/403) — ใช้ก่อน ไม่มีค่อยใช้ข้อความกลางของหน้า
function errorMessage(error, fallback) {
  return error?.message || fallback;
}

// การ์ดตัวเลข 3 ใบของสาขาตัวเอง (FE-53) — admin ได้ branches รายการเดียวจาก GET /admin/dashboard
function StatsSection() {
  const { branches, loading, error, refetch } = useAdminDashboard();
  const stats = branches[0];

  if (loading) {
    return (
      <div className="admin-dashboard__tiles">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height="130px" radius="12px" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorState message={errorMessage(error, "โหลดข้อมูลสรุปไม่สำเร็จ")} onRetry={refetch} />;
  if (!stats) return <EmptyState message="ยังไม่มีข้อมูลสาขาที่คุณดูแล" />;

  return (
    <div className="admin-dashboard__tiles">
      <StatTile
        label="ห้องว่างรายวันวันนี้"
        Icon={IconDoor}
        value={stats.daily_rooms_free}
        total={stats.daily_rooms_total}
        unit="ห้อง"
      />
      <StatTile
        label="ห้องว่างรายเดือนวันนี้"
        Icon={IconDoor}
        value={stats.monthly_rooms_free}
        total={stats.monthly_rooms_total}
        unit="ห้อง"
      />
      <StatTile
        label="รอตรวจสอบการจอง"
        Icon={IconClipboardClock}
        value={stats.pending_review}
        total={stats.bookings_total}
        unit="รายการ"
      />
    </div>
  );
}

// เนื้อในกล่อง "รายการจองล่าสุด" (FE-54) — state แยกจากการ์ดด้านบน
function LatestBookingsBody() {
  const { bookings, loading, error, refetch } = useLatestBookings();

  if (loading) {
    return (
      <div className="admin-dashboard__table-skeleton">
        {Array.from({ length: LATEST_BOOKINGS_LIMIT }, (_, i) => (
          <Skeleton key={i} height="2.25rem" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorState message={errorMessage(error, "โหลดรายการจองไม่สำเร็จ")} onRetry={refetch} />;
  if (bookings.length === 0) return <EmptyState message="ยังไม่มีรายการจอง" />;

  return (
    <div className="admin-dashboard__table-scroll">
      <table className="staff-table admin-bookings-table">
        <thead>
          <tr>
            <th>รหัส</th>
            <th>สมาชิก</th>
            <th>ประเภท</th>
            <th>ห้อง</th>
            <th>วันที่จอง</th>
            <th>ราคา</th>
            <th>สถานะ</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => {
            const status = getBookingStatus(b.status);
            return (
              <tr key={b.id}>
                <td>{b.code}</td>
                <td>{b.member_name || "-"}</td>
                <td>{getStayTypeLabel(b.stay_type)}</td>
                <td>{b.room_number || "-"}</td>
                <td>{formatBookingDate(b.created_at)}</td>
                <td>{formatBookingAmount(b.total_amount)}</td>
                <td>
                  <span className={`booking-status booking-status--${status.tone}`}>{status.label}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// แดชบอร์ดของผู้ดูแลระบบ (docs/task/frontend/11-admin-dashboard.md, FE-53/FE-54)
// prototype หน้า 46 ภาพ 60 — admin เห็นเฉพาะสาขาตัวเอง โดย backend เป็นคนจำกัดสิทธิ์ทั้ง 2 เส้น
// (GET /admin/dashboard และ GET /admin/bookings ไม่ส่ง branch_id)
export function AdminDashboardPage() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1>แดชบอร์ด</h1>
        <p>สรุปข้อมูลประจำวันที่ {todayThai()}</p>
      </div>

      <StatsSection />

      <section className="admin-dashboard__bookings">
        <div className="admin-dashboard__bookings-head">
          <h2>รายการจองล่าสุด</h2>
          <Link to="/admin/bookings">ดูทั้งหมด</Link>
        </div>
        <LatestBookingsBody />
      </section>
    </div>
  );
}
