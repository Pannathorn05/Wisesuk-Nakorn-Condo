import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { useSlipImage } from "../../../hooks/useSlipImage";
import { IconClose } from "../../../components/icons/index";
import { formatBookingAmount, formatBookingDateTime, getPaymentStatusLabel } from "../../../utils/bookingFormat";
import "../../superadmin/Staff/StaffModal.css";
import "./BookingModals.css";

// modal "ดูสลิป" (docs/task/frontend/12-admin-bookings.md FE-58, Gap 3) — prototype ไม่มีภาพปลายทาง
// ใช้ latest_payment ที่มากับแถวในตาราง · ตั้งแต่ backend 1ba4644 (2026-12-15) slip_url ต้องล็อกอินก่อนเปิด
// จึงโหลดรูปพร้อม token ผ่าน useSlipImage แล้วแสดงเป็น object URL (ใส่ slip_url ใน <img> ตรง ๆ ไม่ได้แล้ว)
// backend ไม่เทียบยอดที่แจ้งกับยอดใบจอง จึงโชว์คู่กันให้แอดมินเทียบเอง
export function SlipModal({ booking, onClose }) {
  const boxRef = useRef(null);
  const [broken, setBroken] = useState(false);
  useClickOutside(boxRef, onClose, Boolean(booking));

  const payment = booking?.latest_payment;
  const slip = useSlipImage(payment?.slip_url);
  if (!payment) return null;
  const showImage = slip.status === "ready" && !broken;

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
            {slip.status === "loading" ? (
              <p className="slip-modal__broken" role="status">
                กำลังโหลดรูปสลิป...
              </p>
            ) : slip.status === "error" ? (
              <p className="slip-modal__broken" role="alert">
                โหลดรูปสลิปไม่สำเร็จ{" "}
                <button type="button" className="btn btn-outline" onClick={slip.retry}>
                  ลองใหม่
                </button>
              </p>
            ) : showImage ? (
              <img src={slip.src} alt={`สลิปโอนเงินของ ${booking.code}`} onError={() => setBroken(true)} />
            ) : (
              <p className="slip-modal__broken" role="img" aria-label="ไม่พบรูปสลิป">
                เปิดรูปสลิปไม่ได้ ไฟล์อาจถูกลบหรือย้ายไปแล้ว
              </p>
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
          {showImage && (
            <a className="btn btn-outline" href={slip.src} target="_blank" rel="noopener noreferrer">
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
