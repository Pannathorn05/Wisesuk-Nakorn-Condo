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
