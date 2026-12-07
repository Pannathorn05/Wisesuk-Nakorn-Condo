import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { useMemberBookings, useRoomLookup } from "../../../hooks/useAdminMembers";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconClose } from "../../../components/icons/index";
import {
  getBookingStatus,
  getStayTypeLabel,
  formatBookingDate,
  formatBookingDateTime,
  formatBookingAmount,
} from "../../../utils/bookingFormat";
import { SlipModal } from "../Bookings/SlipModal";
import "../../superadmin/Staff/StaffModal.css";
import "../../../components/admin/BookingStatus.css";
import "../Bookings/BookingModals.css";
import "./MemberBookingsModal.css";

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
function BookingCard({ booking: b, room, onSlip }) {
  const status = getBookingStatus(b.status);
  const monthly = b.stay_type === "monthly";
  return (
    <article className="mbk-card">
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
              <Row label="นัดทำสัญญา">{b.appointment_at ? formatBookingDateTime(b.appointment_at) : "ยังไม่ได้นัด"}</Row>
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
            {b.guest_phone ? ` · ${b.guest_phone}` : ""}
          </Row>
          <Row label="ติดต่อฉุกเฉิน">
            {b.emergency_phone || "-"}
            {b.emergency_relation ? ` (${b.emergency_relation})` : ""}
          </Row>
        </dl>
      </div>
      <div className="mbk-card__side">
        <span className={`booking-status booking-status--${status.tone}`}>{status.label}</span>
        {b.latest_payment && (
          <button type="button" className="mbk-slip" onClick={() => onSlip(b)}>
            ดูสลิป
          </button>
        )}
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

// modal "ประวัติการจอง" ของสมาชิกรายคน (ภาพ 70) — FE-78/FE-79
// admin เห็นเฉพาะใบในสาขาตัวเอง → empty ต้องบอกชื่อสาขา ไม่ใช่ "ไม่มีข้อมูล" เฉย ๆ (Gap 6)
export function MemberBookingsModal({ member, branchName, onClose }) {
  const boxRef = useRef(null);
  const [slipBooking, setSlipBooking] = useState(null);
  const { items, loading, loadingMore, error, moreError, hasMore, retry, loadMore } = useMemberBookings(member.id);
  const rooms = useRoomLookup();

  // ระหว่างเปิดสลิปซ้อนอยู่ ห้ามให้คลิก/Esc ปิด modal ประวัติไปด้วย — ปิดสลิปแล้วกลับมาที่นี่ (FE-79)
  useClickOutside(boxRef, onClose, !slipBooking);

  let body;
  if (loading) {
    body = (
      <div className="mbk-list">
        {[1, 2].map((i) => (
          <Skeleton key={i} height="150px" radius="16px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดประวัติการจองไม่สำเร็จ"}</p>
        <button type="button" className="btn btn-outline" onClick={retry}>
          ลองใหม่
        </button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <div className="state-box">
        <p>ยังไม่มีประวัติการจองที่สาขา{branchName || "ของคุณ"}</p>
      </div>
    );
  } else {
    body = (
      <div className="mbk-list">
        {items.map((b) => (
          <BookingCard key={b.id} booking={b} room={rooms[b.room_id]} onSlip={setSlipBooking} />
        ))}
        {moreError && (
          <p className="staff-modal__banner" role="alert">
            {moreError.message || "โหลดเพิ่มไม่สำเร็จ"}
          </p>
        )}
        {hasMore && (
          <button type="button" className="btn btn-outline mbk-more" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "กำลังโหลด..." : "โหลดเพิ่ม"}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label="ประวัติการจอง">
        <div className="staff-modal__box mbk-modal" ref={boxRef}>
          <button type="button" className="staff-modal__close" onClick={onClose} aria-label="ปิด">
            <IconClose width={20} height={20} />
          </button>
          <h2>
            ประวัติการจอง <span className="mbk-modal__who">· {fullName(member.first_name, member.last_name)}</span>
          </h2>
          {body}
        </div>
      </div>
      <SlipModal booking={slipBooking} onClose={() => setSlipBooking(null)} />
    </>
  );
}
