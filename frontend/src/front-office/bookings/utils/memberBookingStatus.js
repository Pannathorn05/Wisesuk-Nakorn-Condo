import { getBookingStatus } from "../../../utils/bookingFormat";

// สถานะที่สมาชิกเห็นในหน้าประวัติการจอง (docs/task/frontend/17-member-bookings.md Gap 1, 8)
// BookingStatus ไม่มี "rejected" — ใบที่ admin ปฏิเสธสลิปจะเด้งกลับเป็น pending_payment
// แยกได้จาก latest_payment.status === "rejected" ซึ่งรายการไม่แนบให้ใบ pending_payment → ต้องได้ detail จาก GET /bookings/{id}
// detail = Booking จาก GET /bookings/{id} (undefined = ยังโหลด / null = โหลดไม่สำเร็จ → ถือเป็นรอชำระเงิน)
export function getMemberBookingView(booking, detail) {
  if (booking?.status === "pending_payment") {
    const payment = detail?.latest_payment;
    if (payment?.status === "rejected") {
      const reason = (payment.reject_reason || "").trim();
      return {
        status: { label: "ปฏิเสธ", tone: "danger" },
        rejected: true,
        reason,
        note: "กรุณาแจ้งชำระเงินใหม่เพื่อยืนยันการจอง",
      };
    }
    return { status: getBookingStatus("pending_payment"), rejected: false, reason: "", note: "กรุณาแจ้งชำระเงินเพื่อยืนยันการจอง" };
  }
  return { status: getBookingStatus(booking?.status), rejected: false, reason: "", note: "" };
}

// ?page= จาก URL → จำนวนเต็มบวก (ค่าแปลกเป็น 1) กัน 400 "พารามิเตอร์ page ต้องเป็นจำนวนเต็มบวก"
export function parsePage(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}
