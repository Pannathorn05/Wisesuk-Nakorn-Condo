import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { getBooking, submitPayment } from "../../api/bookingApi";
import { getRoom } from "../../api/roomApi";
import { ApiError } from "../../api/client";
import { ErrorState } from "../../components/common/ErrorState";
import { Skeleton } from "../../components/common/Skeleton";
import { AuthInput } from "../../components/auth/AuthInput";
import { IconCalendar, IconClock, IconUpload } from "../../components/icons/index";
import { getBookingStatus } from "../../utils/bookingFormat";
import { getPaymentAccount } from "../../config/paymentAccount";
import { apiErrorText } from "../shared/utils/apiErrorText";
import { BookingRoomCard, BookingRoomCardSkeleton } from "./components/BookingRoomCard";
import { BookingPanel, BookingSummary, REFUND_WARNING } from "./components/BookingPanel";
import { BookingDialog } from "./components/BookingDialog";
import { SlipUpload } from "./components/SlipUpload";
import { bookingSummary, formatBaht } from "./utils/bookingForm";
import {
  initialPaymentValues,
  validatePayment,
  buildTransferredAt,
  parseAmount,
  mapPaymentFieldErrors,
} from "./utils/paymentForm";
import "../../components/admin/BookingStatus.css";
import "../../components/auth/AuthForm.css";
import "./BookingFlow.css";

// ใบที่ไม่ใช่ pending_payment ไม่ต้องแจ้งชำระ (Gap 12) — บอกสถานะแทนฟอร์ม
const STATUS_MESSAGE = {
  awaiting_review: "ส่งหลักฐานการชำระเงินแล้ว กำลังรอผู้ดูแลตรวจสอบ",
  approved: "การจองนี้ได้รับการอนุมัติแล้ว ไม่ต้องชำระเงินเพิ่ม",
  cancelled: "การจองนี้ถูกยกเลิกแล้ว",
};

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// หน้าชำระเงิน / อัปโหลดสลิป (docs/task/frontend/18-member-booking-payment.md FE-94–95, prototype ภาพ 40–46)
export function PaymentPage() {
  const { bookingId } = useParams();
  const bookingQ = useAsync((signal) => getBooking(bookingId, signal).then((res) => res.data), [bookingId]);
  const booking = bookingQ.data;
  // การ์ดห้องซ้าย — โหลดไม่ได้ใช้ข้อมูลสาขา/ห้องจากใบจองแทน (ห้องถูกลบไปแล้วก็ยังแจ้งชำระได้)
  const roomQ = useAsync(
    (signal) => (booking?.room_id ? getRoom(booking.room_id, signal).then((res) => res.data) : Promise.resolve(null)),
    [booking?.room_id]
  );

  let left = null;
  let right;
  if (bookingQ.loading) {
    left = <BookingRoomCardSkeleton />;
    right = (
      <div className="bk-panel bk-panel--loading" aria-busy="true">
        <Skeleton height="64px" radius="0" />
        <div className="bk-panel__body">
          <Skeleton height="6rem" />
          <Skeleton height="4rem" style={{ marginTop: 16 }} />
          <Skeleton height="2.8rem" style={{ marginTop: 16 }} />
        </div>
      </div>
    );
  } else if (bookingQ.error) {
    const notFound =
      bookingQ.error instanceof ApiError && (bookingQ.error.status === 404 || bookingQ.error.status === 400);
    right = notFound ? (
      <div className="bk-state">
        <p>ไม่พบรายการจองนี้</p>
        <Link to="/bookings" className="btn btn-primary">
          ไปหน้าประวัติการจอง
        </Link>
      </div>
    ) : (
      <ErrorState message={apiErrorText(bookingQ.error, {}, "โหลดข้อมูลการจองไม่สำเร็จ")} onRetry={bookingQ.refetch} />
    );
  } else if (booking) {
    left = roomQ.loading ? <BookingRoomCardSkeleton /> : <BookingRoomCard room={roomQ.data} fallback={booking} />;
    right =
      booking.status === "pending_payment" ? (
        <PaymentForm key={booking.id} booking={booking} />
      ) : (
        <BookingStatusPanel booking={booking} />
      );
  }

  return (
    <section className="section bk-page">
      <div className="container">
        <header className="bk-page__heading">
          <h1>ชำระเงิน</h1>
          <p>แจ้งชำระเงิน / อัปโหลดสลิป</p>
        </header>
        <div className={`bk-page__grid ${left ? "" : "bk-page__grid--single"}`}>
          {left}
          <div className="bk-page__main">{right}</div>
        </div>
      </div>
    </section>
  );
}

function BookingStatusPanel({ booking }) {
  const status = getBookingStatus(booking.status);
  return (
    <BookingPanel icon={<IconUpload width={20} height={20} />} title="แจ้งชำระเงิน / อัปโหลดสลิป">
      <div className="bk-state">
        <span className={`booking-status booking-status--${status.tone}`}>{status.label}</span>
        <p>
          ใบจอง {booking.code} — {STATUS_MESSAGE[booking.status] || "การจองนี้ไม่อยู่ในสถานะที่แจ้งชำระเงินได้"}
        </p>
        <Link to="/bookings" className="btn btn-primary">
          ไปหน้าประวัติการจอง
        </Link>
      </div>
    </BookingPanel>
  );
}

function PaymentForm({ booking }) {
  const navigate = useNavigate();
  const account = getPaymentAccount();
  const [values, setValues] = useState(() => initialPaymentValues(booking.total_amount));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [conflict, setConflict] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const rejected = booking.latest_payment?.status === "rejected" ? booking.latest_payment : null;
  const amount = parseAmount(values.amount);
  // backend ไม่เทียบยอดกับ total_amount — เตือนแต่ไม่บล็อก (Gap 8)
  const mismatch = !errors.amount && amount > 0 && booking.total_amount && amount !== booking.total_amount;

  function update(patch) {
    setValues((v) => ({ ...v, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      if ("date" in patch || "time" in patch) {
        delete next.date;
        delete next.time;
      }
      return next;
    });
    setFormError("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validatePayment(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError("กรุณาตรวจสอบข้อมูลที่กรอก");
      return;
    }
    setFormError("");
    setConflict("");
    setConfirming(true);
  }

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    try {
      await submitPayment(booking.id, {
        slip: values.slip,
        amount,
        transferred_at: buildTransferredAt(values),
      });
      setConfirming(false);
      setDone(true);
    } catch (err) {
      setConfirming(false);
      if (err instanceof ApiError && err.status === 409) {
        setConflict(apiErrorText(err, {}, "รายการจองนี้ไม่อยู่ในสถานะที่แจ้งชำระเงินได้"));
      } else if (err instanceof ApiError && err.fields) {
        setErrors(mapPaymentFieldErrors(err.fields));
        setFormError("กรุณาตรวจสอบข้อมูลที่กรอก");
      } else if (err instanceof ApiError && err.status === 400 && /สลิป|ไฟล์|รูป/.test(err.message || "")) {
        setErrors({ slip: err.message });
      } else if (err instanceof ApiError && err.status === 404) {
        setConflict("ไม่พบรายการจองนี้ อาจถูกยกเลิกไปแล้ว");
      } else {
        setFormError(apiErrorText(err, {}, "ส่งหลักฐานการชำระเงินไม่สำเร็จ กรุณาลองใหม่"));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BookingPanel
      icon={<IconUpload width={20} height={20} />}
      title="แจ้งชำระเงิน / อัปโหลดสลิป"
      subtitle="แนบหลักฐานการโอนเงินผ่านระบบ"
    >
      <form className="bk-form" onSubmit={handleSubmit} noValidate>
        {rejected && (
          <div className="bk-banner bk-banner--error" role="status">
            <strong>หลักฐานการชำระเงินครั้งก่อนถูกปฏิเสธ</strong>
            {rejected.reject_reason ? ` — เหตุผล: ${rejected.reject_reason}` : ""} กรุณาส่งหลักฐานใหม่อีกครั้ง
          </div>
        )}

        <div className="bk-account">
          <p className="bk-warning bk-warning--left">{REFUND_WARNING}</p>
          {account ? (
            <>
              <p className="bk-account__title">ข้อมูลบัญชีสำหรับโอนเงิน</p>
              <p>ธนาคาร: {account.bank}</p>
              <p>เลขที่บัญชี: {account.number}</p>
              <p>ชื่อบัญชี: {account.name}</p>
            </>
          ) : (
            <p>กรุณาติดต่อสาขา {booking.branch_name || ""} เพื่อรับข้อมูลบัญชีสำหรับโอนเงิน</p>
          )}
        </div>

        <div className="bk-field">
          <span className="bk-field__label">ยอดที่ต้องชำระ · ใบจอง {booking.code}</span>
          <BookingSummary summary={bookingSummary(booking)} />
        </div>

        <div className="bk-grid bk-grid--2">
          <AuthInput
            label="วันที่โอนเงิน"
            type="date"
            icon={<IconCalendar width={18} height={18} />}
            max={todayKey()}
            value={values.date}
            onChange={(e) => update({ date: e.target.value })}
            error={errors.date}
            disabled={submitting}
          />
          <AuthInput
            label="เวลาที่โอน"
            type="time"
            icon={<IconClock width={18} height={18} />}
            value={values.time}
            onChange={(e) => update({ time: e.target.value })}
            error={errors.time}
            disabled={submitting}
          />
        </div>

        <div>
          <AuthInput
            label="จำนวนเงิน"
            inputMode="decimal"
            placeholder="0.00"
            value={values.amount}
            onChange={(e) => update({ amount: e.target.value })}
            error={errors.amount}
            disabled={submitting}
          />
          {mismatch && (
            <p className="bk-note">จำนวนเงินไม่ตรงกับยอดที่ต้องชำระ ({formatBaht(booking.total_amount)}) กรุณาตรวจสอบอีกครั้ง</p>
          )}
        </div>

        <SlipUpload file={values.slip} onChange={(slip) => update({ slip })} error={errors.slip} disabled={submitting} />

        {conflict && (
          <p className="bk-banner bk-banner--error" role="alert">
            {conflict} — <Link to="/bookings">ไปหน้าประวัติการจอง</Link>
          </p>
        )}
        {formError && (
          <p className="bk-banner bk-banner--error" role="alert">
            {formError}
          </p>
        )}

        <button type="submit" className="btn btn-primary bk-submit" disabled={submitting || Boolean(conflict)}>
          ส่งหลักฐานการชำระเงิน
        </button>
      </form>

      {confirming && (
        <BookingDialog title="ยืนยันการชำระเงิน" onClose={() => setConfirming(false)} busy={submitting}>
          <div className="bk-dialog__actions">
            <button type="button" className="btn bk-dialog__secondary" onClick={() => setConfirming(false)} disabled={submitting}>
              ยกเลิก
            </button>
            <button type="button" className="btn btn-primary" onClick={handleConfirm} disabled={submitting}>
              {submitting ? "กำลังส่ง..." : "ยืนยัน"}
            </button>
          </div>
          <p className="bk-warning">{REFUND_WARNING}</p>
        </BookingDialog>
      )}

      {done && (
        <BookingDialog title="ยืนยันการชำระเงินสำเร็จ" onClose={() => navigate("/bookings")}>
          <p className="bk-dialog__text">ส่งหลักฐานแล้ว ผู้ดูแลสาขาจะตรวจสอบและแจ้งผลให้ทราบ</p>
          <div className="bk-dialog__actions">
            <Link to="/" className="btn bk-dialog__secondary">
              หน้าหลัก
            </Link>
            <Link to="/bookings" className="btn btn-primary">
              ประวัติการจอง
            </Link>
          </div>
        </BookingDialog>
      )}
    </BookingPanel>
  );
}
