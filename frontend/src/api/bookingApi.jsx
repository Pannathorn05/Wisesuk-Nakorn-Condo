import { apiClient } from "./client";

// GET /api/v1/bookings/{id} -> { data: Booking } พร้อม latest_payment เสมอถ้าเคยแจ้งชำระ
// (ต่างจากรายการ /admin/bookings ที่ไม่แนบให้ใบ pending_payment — ใบที่ถูกปฏิเสธจึงดูเหตุผลได้จากเส้นนี้เท่านั้น)
// เจ้าของใบ / admin สาขาเดียวกัน / superadmin · admin คนละสาขา → 403 · ไม่มีใบ → 404
export function getBooking(bookingId, signal) {
  return apiClient.get(`/bookings/${encodeURIComponent(bookingId)}`, { signal });
}

// GET /api/v1/bookings -> BookingPage { data: Booking[], meta } · ใบจองของตัวเอง (member เท่านั้น — role อื่น 403)
export function listMyBookings({ page, page_size, status, stay_type } = {}, signal) {
  return apiClient.get("/bookings", { params: { page, page_size, status, stay_type }, signal });
}

// POST /api/v1/bookings -> 201 { data: Booking } (member เท่านั้น) — docs/task/frontend/18-member-booking-payment.md FE-91
// CreateBookingRequest เป็น additionalProperties: false → ส่งเฉพาะ field ใน schema และตัดค่าว่างทิ้ง (ส่ง "" ไปจะโดน 422 รูปแบบผิด)
const CREATE_BOOKING_FIELDS = [
  "room_id", "stay_type", "guest_first_name", "guest_last_name", "guest_phone",
  "emergency_phone", "emergency_relation", "check_in_date", "check_out_date", "move_in_date", "contract_date",
];
export function createBooking(values) {
  const body = {};
  CREATE_BOOKING_FIELDS.forEach((k) => {
    const v = typeof values[k] === "string" ? values[k].trim() : values[k];
    if (v !== undefined && v !== null && v !== "") body[k] = v;
  });
  return apiClient.post("/bookings", body);
}

// POST /api/v1/bookings/{id}/payment (multipart) -> { data: Booking } สถานะเป็น awaiting_review
// transferred_at = "YYYY-MM-DD HH:MM" (ไม่มี timezone = เวลาไทยตาม spec)
export function submitPayment(bookingId, { slip, amount, transferred_at, note }) {
  const form = new FormData();
  form.append("slip", slip);
  form.append("amount", String(amount));
  form.append("transferred_at", transferred_at);
  if (note) form.append("note", note);
  return apiClient.post(`/bookings/${encodeURIComponent(bookingId)}/payment`, form);
}

// GET /api/v1/bookings/{id}/payments/{pid}/slip -> ไฟล์รูปสลิป (backend 1ba4644, 2026-12-15)
// ต้องล็อกอิน: เจ้าของใบ / admin สาขาเดียวกัน / superadmin · คนอื่นหรือไม่มีสลิป → 404
// ใส่ slip_url ใน <img src> ตรง ๆ ไม่ได้แล้ว (ส่ง header Authorization ไม่ได้) จึงโหลดเป็น Blob
// slip_url แบบเดิม (/uploads/slips/...) ของการแจ้งชำระก่อน 2026-12-15 เปิดไม่ได้แล้ว → slipPath ได้ null
const SLIP_PATH = /\/bookings\/[^/?#]+\/payments\/[^/?#]+\/slip$/;

export function slipPath(slipUrl) {
  if (typeof slipUrl !== "string") return null;
  const match = slipUrl.split(/[?#]/)[0].match(SLIP_PATH);
  return match ? match[0] : null;
}

export function fetchSlip(slipUrl, signal) {
  const path = slipPath(slipUrl);
  if (!path) return Promise.resolve(null);
  return apiClient.getBlob(path, { signal });
}
