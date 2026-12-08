import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { IconClose } from "../../../components/icons/index";
import { formatBookingAmount, formatBookingDateTime, getPaymentStatusLabel } from "../../../utils/bookingFormat";
import "../../superadmin/Staff/StaffModal.css";
import "./BookingModals.css";

// modal "ดูสลิป" (docs/task/frontend/12-admin-bookings.md FE-58, Gap 3) — prototype ไม่มีภาพปลายทาง
// ใช้ latest_payment ที่มากับแถวในตาราง ไม่ยิง API เพิ่ม · slip_url เปิดได้โดยไม่ต้องล็อกอิน (AC-17)
// backend ไม่เทียบยอดที่แจ้งกับยอดใบจอง จึงโชว์คู่กันให้แอดมินเทียบเอง
export function SlipModal({ booking, onClose }) {
  const boxRef = useRef(null);
  const [broken, setBroken] = useState(false);
  useClickOutside(boxRef, onClose, Boolean(booking));

  const payment = booking?.latest_payment;
  if (!payment) return null;

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label={`สลิปของ ${booking.code}`}>
      <div className="staff-modal__box slip-modal" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={onClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <h2>สลิปการชำระเงิน {booking.code}</h2>

        {/* เลื่อนเฉพาะส่วนนี้ — หัวกับปุ่มอยู่กับที่ และ scrollbar ไม่ตัดมุมโค้งของกล่อง (แบบเดียวกับ room-modal) */}
        <div className="slip-modal__body">
          <div className="slip-modal__image">
            {/* รูปเสีย/ถูกลบ: บอกเป็นข้อความ ไม่ใช้ ImageWithFallback (ไอคอนอาคารสื่อผิดความหมายสำหรับสลิป) */}
            {broken || !payment.slip_url ? (
              <p className="slip-modal__broken" role="img" aria-label="ไม่พบรูปสลิป">
                เปิดรูปสลิปไม่ได้ ไฟล์อาจถูกลบหรือย้ายไปแล้ว
              </p>
            ) : (
              <img src={payment.slip_url} alt={`สลิปโอนเงินของ ${booking.code}`} onError={() => setBroken(true)} />
            )}
          </div>

          <dl className="booking-modal__dl">
            <dt>ยอดที่แจ้งโอน</dt>
            <dd>{formatBookingAmount(payment.amount)}</dd>
            <dt>ยอดของใบจอง</dt>
            <dd>{formatBookingAmount(booking.total_amount)}</dd>
            <dt>เวลาโอน</dt>
            <dd>{formatBookingDateTime(payment.transferred_at)}</dd>
            <dt>สถานะการชำระ</dt>
            <dd>{getPaymentStatusLabel(payment.status)}</dd>
            <dt>หมายเหตุ</dt>
            <dd>{payment.note || "-"}</dd>
          </dl>
        </div>

        <div className="staff-modal__actions">
          {payment.slip_url && !broken && (
            <a className="btn btn-outline" href={payment.slip_url} target="_blank" rel="noopener noreferrer">
              เปิดรูปเต็ม
            </a>
          )}
          <button type="button" className="btn btn-primary" onClick={onClose}>
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
}
