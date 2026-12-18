import { useEffect, useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { useBookingDetail } from "../../../hooks/useBookingDetail";
import { useSlipImage } from "../../../hooks/useSlipImage";
import { approveBooking, rejectBooking, setBookingAppointment } from "../../../api/adminApi";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconClose } from "../../../components/icons/index";
import {
  getBookingStatus,
  getStayTypeLabel,
  getPaymentStatusLabel,
  formatBookingDate,
  formatBookingDateTime,
  formatBookingAmount,
  toBangkokInputValue,
  bangkokInputToRfc3339,
} from "../../../utils/bookingFormat";
import "../../superadmin/Staff/StaffModal.css";
import "../../../components/admin/BookingStatus.css";
import "./BookingModals.css";
import { formatPhone } from "../../../utils/phone";

// 404 ของใบจองไม่มี message เฉพาะ ("ไม่พบข้อมูลที่ต้องการ") — บอกให้ชัดว่าหมายถึงใบจองนี้
// อย่างอื่น (403/409/422/400) backend ส่งข้อความไทยที่อ่านรู้เรื่องมาแล้ว ใช้ตามนั้น
function humanError(err, fallback) {
  if (err?.status === 404) return "ไม่พบรายการจองนี้ อาจถูกลบไปแล้วหรือไม่ได้อยู่ในสาขาของคุณ";
  return err?.message || fallback;
}

// ลิงก์ "ดูสลิป" — slip_url ต้องล็อกอินก่อนเปิด (backend 1ba4644) ลิงก์ตรงจะได้ 401
// จึงโหลดพร้อม token เป็น object URL ก่อน แล้วค่อยให้กดเปิดแท็บใหม่ (เปิดทันทีตอนกด ไม่โดน popup blocker)
function SlipLink({ slipUrl }) {
  const slip = useSlipImage(slipUrl);
  if (slip.status === "loading") return <span className="booking-modal__muted">กำลังโหลดสลิป...</span>;
  if (slip.status === "error")
    return (
      <button type="button" className="booking-slip-link" onClick={slip.retry}>
        โหลดสลิปไม่สำเร็จ ลองใหม่
      </button>
    );
  if (slip.status !== "ready") return <span className="booking-modal__muted">เปิดสลิปไม่ได้ ไฟล์อาจถูกลบไปแล้ว</span>;
  return (
    <a className="booking-slip-link" href={slip.src} target="_blank" rel="noopener noreferrer">
      ดูสลิป
    </a>
  );
}

function guestName(b) {
  return [b.guest_first_name, b.guest_last_name].filter(Boolean).join(" ") || "-";
}

function stayPeriod(b) {
  if (b.stay_type === "daily") {
    const nights = b.nights ? ` · ${b.nights} คืน` : "";
    return `${formatBookingDate(b.check_in_date)} ถึง ${formatBookingDate(b.check_out_date)}${nights}`;
  }
  return `ย้ายเข้า ${formatBookingDate(b.move_in_date)}${b.contract_date ? ` · ทำสัญญา ${formatBookingDate(b.contract_date)}` : ""}`;
}

// modal "จัดการ" (docs/task/frontend/12-admin-bookings.md FE-59…FE-62) — prototype ไม่มีภาพปลายทาง (Gap 4)
// ปุ่มขึ้นตามสถานะ/ประเภทจริงเท่านั้น:
//   awaiting_review           → อนุมัติ / ปฏิเสธ (ต้องมีเหตุผล)
//   monthly ที่ยังไม่ cancelled → ตั้ง/แก้วันนัดทำสัญญา (backend ไม่ตรวจสถานะ แต่ใบยกเลิกตั้งนัดไม่มีความหมาย — Gap 5)
// admin ไม่มี endpoint ยกเลิกใบจอง จึงไม่มีปุ่มยกเลิก
export function ManageBookingModal({ bookingId, onClose, onChanged, onDone }) {
  const boxRef = useRef(null);
  const busyRef = useRef(false); // กันกดรัวก่อน state จะ re-render ทัน → ยิงครั้งเดียวเสมอ
  const { booking, loading, error, refetch } = useBookingDetail(bookingId);

  const [mode, setMode] = useState(null); // null | "approve" | "reject"
  const [reason, setReason] = useState("");
  const [apptValue, setApptValue] = useState("");
  const [apptNote, setApptNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [actionError, setActionError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // เติมนัดเดิมทุกครั้งที่โหลดใบใหม่ (รวมหลัง 409 ที่โหลดสถานะล่าสุดมา)
  useEffect(() => {
    setApptValue(toBangkokInputValue(booking?.appointment_at));
    setApptNote(booking?.appointment_note || "");
  }, [booking?.id, booking?.appointment_at, booking?.appointment_note]);

  const safeClose = () => {
    if (!busyRef.current) onClose();
  };
  useClickOutside(boxRef, safeClose, Boolean(bookingId));

  if (!bookingId) return null;

  async function run(action, { onFieldErrors } = {}) {
    if (busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    setActionError("");
    setFieldErrors({});
    try {
      const message = await action();
      onDone(message);
    } catch (err) {
      if (err?.status === 422 && err.fields && onFieldErrors) onFieldErrors(err.fields);
      setActionError(humanError(err, "ทำรายการไม่สำเร็จ กรุณาลองใหม่"));
      // 409 = ใบถูกตรวจไปแล้ว (อีกแท็บ/อีกคน) → โหลดสถานะจริงล่าสุดทั้งใน modal และตาราง (Gap 7)
      if (err?.status === 409) {
        setMode(null);
        refetch();
        onChanged();
      }
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  }

  const handleApprove = () =>
    run(async () => {
      await approveBooking(bookingId);
      return `อนุมัติรายการ ${booking.code} แล้ว`;
    });

  function handleReject() {
    const trimmed = reason.trim();
    if (!trimmed) {
      setFieldErrors({ reason: "กรุณาระบุเหตุผลที่ปฏิเสธ เพื่อแจ้งกลับไปยังสมาชิก" });
      return;
    }
    run(
      async () => {
        await rejectBooking(bookingId, trimmed);
        return `ปฏิเสธรายการ ${booking.code} แล้ว ใบจองกลับไปรอชำระเงิน`;
      },
      { onFieldErrors: (fields) => setFieldErrors({ reason: fields.reason }) }
    );
  }

  function handleAppointment(e) {
    e.preventDefault();
    const appointmentAt = bangkokInputToRfc3339(apptValue);
    if (!appointmentAt) {
      setFieldErrors({ appointment_at: "กรุณาเลือกวันและเวลานัด" });
      return;
    }
    if (new Date(appointmentAt) <= new Date()) {
      setFieldErrors({ appointment_at: "วันนัดต้องเป็นเวลาในอนาคต" });
      return;
    }
    const body = { appointment_at: appointmentAt };
    if (apptNote.trim()) body.note = apptNote.trim();
    run(
      async () => {
        await setBookingAppointment(bookingId, body);
        return `บันทึกวันนัดทำสัญญาของ ${booking.code} แล้ว`;
      },
      { onFieldErrors: (fields) => setFieldErrors({ appointment_at: fields.appointment_at, note: fields.note }) }
    );
  }

  let body;
  // ปุ่มอนุมัติ/ปฏิเสธอยู่นอกส่วนที่เลื่อน — กดได้เสมอโดยไม่ต้องเลื่อนลงไปหา
  let actions = null;
  if (loading) {
    body = (
      <div className="booking-modal__skeleton">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} height="1.5rem" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{humanError(error, "โหลดรายละเอียดการจองไม่สำเร็จ")}</p>
        {error.status !== 404 && error.status !== 403 && (
          <button type="button" className="btn btn-outline" onClick={refetch}>
            ลองใหม่
          </button>
        )}
      </div>
    );
  } else if (booking) {
    const status = getBookingStatus(booking.status);
    const payment = booking.latest_payment;
    const canReview = booking.status === "awaiting_review";
    const canAppoint = booking.stay_type === "monthly" && booking.status !== "cancelled";

    if (canReview) {
      actions = (
        <div className="staff-modal__actions">
          {mode === null && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setMode("reject")}>
                ปฏิเสธ
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setMode("approve")}>
                อนุมัติ
              </button>
            </>
          )}
          {mode !== null && (
            <>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setMode(null);
                  setFieldErrors({});
                  setActionError("");
                }}
                disabled={submitting}
              >
                ยกเลิก
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={mode === "approve" ? handleApprove : handleReject}
                disabled={submitting}
              >
                {submitting ? "กำลังบันทึก..." : mode === "approve" ? "ยืนยันอนุมัติ" : "ยืนยันปฏิเสธ"}
              </button>
            </>
          )}
        </div>);
    }

    body = (
      <>
        <p className="booking-modal__status">
          สถานะ <span className={`booking-status booking-status--${status.tone}`}>{status.label}</span>
        </p>

        <section className="booking-modal__section">
          <h3>ข้อมูลการจอง</h3>
          <dl className="booking-modal__dl">
            <dt>สมาชิก</dt>
            <dd>
              {booking.member_name || "-"}
              {booking.member_email && <small>{booking.member_email}</small>}
            </dd>
            <dt>ผู้เข้าพัก</dt>
            <dd>
              {guestName(booking)}
              {booking.guest_phone && <small>{formatPhone(booking.guest_phone)}</small>}
            </dd>
            <dt>ติดต่อฉุกเฉิน</dt>
            <dd>
              {formatPhone(booking.emergency_phone) || "-"}
              {booking.emergency_relation && <small>{booking.emergency_relation}</small>}
            </dd>
            <dt>ห้อง</dt>
            <dd>
              {booking.room_number || "-"} · {getStayTypeLabel(booking.stay_type)}
            </dd>
            <dt>วันเข้าพัก</dt>
            <dd>{stayPeriod(booking)}</dd>
            <dt>ยอดใบจอง</dt>
            <dd>{formatBookingAmount(booking.total_amount)}</dd>
            <dt>วันที่จอง</dt>
            <dd>{formatBookingDateTime(booking.created_at)}</dd>
          </dl>
        </section>

        <section className="booking-modal__section">
          <h3>การแจ้งชำระล่าสุด</h3>
          {!payment ? (
            <p className="booking-modal__muted">ยังไม่มีการแจ้งชำระ</p>
          ) : (
            <dl className="booking-modal__dl">
              <dt>สถานะ</dt>
              <dd>{getPaymentStatusLabel(payment.status)}</dd>
              {payment.status === "rejected" && (
                <>
                  <dt>เหตุผล</dt>
                  <dd className="booking-modal__rejected">ถูกปฏิเสธ: {payment.reject_reason || "-"}</dd>
                </>
              )}
              <dt>ยอดที่แจ้งโอน</dt>
              <dd>{formatBookingAmount(payment.amount)}</dd>
              <dt>เวลาโอน</dt>
              <dd>{formatBookingDateTime(payment.transferred_at)}</dd>
              <dt>สลิป</dt>
              <dd>
                {payment.slip_url ? <SlipLink slipUrl={payment.slip_url} /> : "-"}
              </dd>
            </dl>
          )}
        </section>

        {canAppoint && (
          <section className="booking-modal__section">
            <h3>นัดทำสัญญา</h3>
            <p className="booking-modal__muted">
              นัดปัจจุบัน: {booking.appointment_at ? formatBookingDateTime(booking.appointment_at) : "ยังไม่ได้นัด"}
            </p>
            <form className="booking-modal__form" onSubmit={handleAppointment} noValidate>
              <label className="staff-field">
                <span className="staff-field__label">วันและเวลานัด (เวลาไทย)</span>
                <input
                  type="datetime-local"
                  value={apptValue}
                  onChange={(e) => {
                    setApptValue(e.target.value);
                    setFieldErrors((f) => ({ ...f, appointment_at: undefined }));
                  }}
                  disabled={submitting}
                />
                {fieldErrors.appointment_at && <span className="staff-field__error">{fieldErrors.appointment_at}</span>}
              </label>
              <label className="staff-field">
                <span className="staff-field__label">หมายเหตุ (ไม่บังคับ)</span>
                <input type="text" value={apptNote} onChange={(e) => setApptNote(e.target.value)} disabled={submitting} />
                {fieldErrors.note && <span className="staff-field__error">{fieldErrors.note}</span>}
              </label>
              <div className="booking-modal__form-actions">
                <button type="submit" className="btn btn-outline" disabled={submitting}>
                  {booking.appointment_at ? "บันทึกวันนัดใหม่" : "บันทึกวันนัด"}
                </button>
              </div>
            </form>
          </section>
        )}

        {canReview && mode === "reject" && (
          <section className="booking-modal__section">
            <h3>ปฏิเสธการจอง</h3>
            <label className="staff-field">
              <span className="staff-field__label">เหตุผลที่ปฏิเสธ (สมาชิกจะได้รับข้อความนี้)</span>
              <textarea
                className="booking-modal__textarea"
                rows={3}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setFieldErrors((f) => ({ ...f, reason: undefined }));
                }}
                disabled={submitting}
                autoFocus
              />
              {fieldErrors.reason && <span className="staff-field__error">{fieldErrors.reason}</span>}
            </label>
          </section>
        )}

        {canReview && mode === "approve" && (
          <p className="booking-modal__confirm">
            ยืนยันอนุมัติรายการ <strong>{booking.code}</strong>?
            {booking.stay_type === "monthly" && " ห้องนี้จะเปลี่ยนเป็นมีผู้เช่าทันที"}
          </p>
        )}

      </>
    );
  }

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label="จัดการการจอง">
      <div className="staff-modal__box booking-modal booking-modal--scroll" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={safeClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <h2>จัดการการจอง {booking?.code || ""}</h2>
        {/* เลื่อนเฉพาะส่วนนี้ — scrollbar ไม่ตัดมุมโค้งของกล่อง (แบบเดียวกับ room-modal / slip-modal) */}
        <div className="booking-modal__scroll">
          {actionError && (
            <p className="staff-modal__banner" role="alert">
              {actionError}
            </p>
          )}
          {body}
        </div>
        {actions}
      </div>
    </div>
  );
}
