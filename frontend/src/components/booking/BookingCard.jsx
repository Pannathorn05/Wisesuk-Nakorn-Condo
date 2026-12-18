import {
  getBookingStatus,
  getStayTypeLabel,
  formatBookingDate,
  formatBookingDateTime,
  formatBookingAmount,
} from "../../utils/bookingFormat";
import "../admin/BookingStatus.css";
import "./BookingCard.css";
import { formatPhone } from "../../utils/phone";

// การ์ดใบจอง 1 ใบ — ใช้ร่วมกันระหว่าง modal ประวัติการจองของ admin (ภาพ 70) และหน้าประวัติการจองของสมาชิก (ภาพ 27)
// ย้ายมาจาก pages/admin/Members/MemberBookingsModal.jsx (docs/task/frontend/17-member-bookings.md, FE-86)
// - statusOverride: { label, tone } แทน badge จาก status (เช่น "ปฏิเสธ" ที่ไม่มีใน BookingStatus)
// - note: ข้อความใต้ข้อมูล (เช่นเหตุผลที่ถูกปฏิเสธ) · onSlip ไม่ส่ง = ไม่มีปุ่ม "ดูสลิป"
// - actions: ปุ่มเพิ่มเติมด้านขวา (เช่น "แจ้งชำระเงิน" ของสมาชิก — FE-96) ไม่ส่ง = ไม่มี
// - room: { building, floor } ของห้อง (Booking ไม่มี 2 field นี้) ไม่มี → "-"
const fullName = (first, last) => [first, last].filter(Boolean).join(" ") || "-";

function Row({ label, children }) {
  return (
    <>
      <dt>{label}:</dt>
      <dd>{children}</dd>
    </>
  );
}

// การ์ด 1 ใบต่อใบจอง (ภาพ 70) — field ตาม Gap 4 · วันที่ใช้ DD-MM-YYYY ให้ตรงหน้าแอดมินอื่น (Gap 5)
export function BookingCard({
  booking: b,
  room,
  onSlip,
  statusOverride,
  note,
  noAppointmentText = "ยังไม่ได้นัด",
  className = "",
  actions,
}) {
  const status = statusOverride || getBookingStatus(b.status);
  const monthly = b.stay_type === "monthly";
  return (
    <article className={`mbk-card ${className}`.trim()}>
      <div className="mbk-card__info">
        <span className="mbk-chip">{getStayTypeLabel(b.stay_type)}</span>
        <dl className="mbk-dl">
          <Row label="รหัส">{b.code}</Row>
          <Row label="สาขา">{b.branch_name || "-"}</Row>
          {monthly && <Row label="อาคาร">{room?.building ?? "-"}</Row>}
          {monthly && <Row label="ชั้น">{room?.floor ?? "-"}</Row>}
          <Row label="ห้อง">{b.room_number || "-"}</Row>
          <Row label="วันที่จอง">{formatBookingDate(b.created_at)}</Row>
          {monthly ? (
            <>
              <Row label="ย้ายเข้า">{formatBookingDate(b.move_in_date)}</Row>
              <Row label="นัดทำสัญญา">{b.appointment_at ? formatBookingDateTime(b.appointment_at) : noAppointmentText}</Row>
            </>
          ) : (
            <Row label="วันที่เข้าพัก">
              {formatBookingDate(b.check_in_date)} – {formatBookingDate(b.check_out_date)}
              {b.nights ? ` (${b.nights} คืน)` : ""}
            </Row>
          )}
          {/* ย้ายมาจากตารางสมาชิก — เป็นข้อมูลรายใบจอง ไม่ใช่ของสมาชิก (Gap 2) */}
          <Row label="ผู้เข้าพัก">
            {fullName(b.guest_first_name, b.guest_last_name)}
            {b.guest_phone ? ` · ${formatPhone(b.guest_phone)}` : ""}
          </Row>
          <Row label="ติดต่อฉุกเฉิน">
            {formatPhone(b.emergency_phone) || "-"}
            {b.emergency_relation ? ` (${b.emergency_relation})` : ""}
          </Row>
        </dl>
        {note && <div className="mbk-card__note">{note}</div>}
      </div>
      <div className="mbk-card__side">
        <span className={`booking-status booking-status--${status.tone}`}>{status.label}</span>
        {onSlip && b.latest_payment && (
          <button type="button" className="mbk-slip" onClick={() => onSlip(b)}>
            ดูสลิป
          </button>
        )}
        {actions && <div className="mbk-card__actions">{actions}</div>}
        <div className="mbk-pay">
          <span className="mbk-pay__title">ยอดชำระ:</span>
          <div className="mbk-pay__line">
            <span>{monthly ? "ค่ามัดจำการทำสัญญา" : "ค่าห้องพัก"}:</span>
            <span>{formatBookingAmount(b.total_amount)}</span>
          </div>
          <div className="mbk-pay__total">
            <span>รวม:</span>
            <strong>{formatBookingAmount(b.total_amount)}</strong>
          </div>
        </div>
      </div>
    </article>
  );
}
