import { apiClient } from "./client";

// GET /api/v1/admin/dashboard -> { data: { branches: BranchSummary[], recent_activities: ActivityLog[] } }
// endpoint เดียวได้ครบทั้งหน้า และ backend เป็นคนตัดสินเองว่าเห็นกี่สาขา
// (spec: "Admin ได้ BranchSummary ของสาขาตัวเองรายการเดียว ส่วน Super Admin ได้ครบทุกสาขา")
export function getAdminDashboard(signal) {
  return apiClient.get("/admin/dashboard", { signal });
}

// GET /api/v1/admin/activity-logs -> { data: ActivityLog[], meta: PageMeta } เรียงใหม่สุดก่อน
// params: branch_id, actor_role, actor_id, action, search, page, page_size — ค่าว่างถูกตัดทิ้งใน client.jsx
// superadmin ไม่ส่ง branch_id = ทุกสาขา (รวมแถวที่ไม่มีสาขา) · search ค้นได้แค่ actor_name / ชื่อสาขา / entity_id
export function listActivityLogs(params, signal) {
  return apiClient.get("/admin/activity-logs", { params, signal });
}

// GET /api/v1/admin/bookings -> { data: Booking[], meta: PageMeta } เรียงใหม่สุดก่อน
// params: branch_id, status, stay_type, search, page, page_size
// admin ไม่ส่ง branch_id = สาขาตัวเอง (ส่งสาขาอื่น → 403) · Booking มี member_name/room_number join มาแล้ว
export function listAdminBookings(params, signal) {
  return apiClient.get("/admin/bookings", { params, signal });
}

// POST /api/v1/admin/bookings/{id}/approve — ไม่มี body · ใบต้องเป็น awaiting_review (ไม่ใช่ → 409)
// ใบสาขาอื่น/ไม่มีใบ → 404 · ใบรายเดือนทำให้ห้องเป็น occupied
export function approveBooking(bookingId) {
  return apiClient.post(`/admin/bookings/${encodeURIComponent(bookingId)}/approve`);
}

// POST /api/v1/admin/bookings/{id}/reject { reason } — ลำดับตรวจ 404 → 409 → 422 (reason ว่าง → fields.reason)
// สำเร็จแล้วใบกลับเป็น pending_payment (ไม่มีสถานะ "rejected" ในใบจอง) เหตุผลเก็บที่ payment.reject_reason
export function rejectBooking(bookingId, reason) {
  return apiClient.post(`/admin/bookings/${encodeURIComponent(bookingId)}/reject`, { reason });
}

// PUT /api/v1/admin/bookings/{id}/appointment { appointment_at, note? } — ใบรายเดือนเท่านั้น (รายวัน → 400)
// เวลาไม่อยู่ในอนาคต/พาร์สไม่ได้ → 422 · เขียนทับนัดเดิมได้
export function setBookingAppointment(bookingId, body) {
  return apiClient.put(`/admin/bookings/${encodeURIComponent(bookingId)}/appointment`, body);
}

// ---------------------------------------------------------------- ห้องพัก (docs/task/frontend/13-admin-rooms.md)

// GET /api/v1/admin/rooms -> { data: Room[], meta } ห้อง is_active ทุกสถานะ · admin ไม่ส่ง branch_id = สาขาตัวเอง
export function listAdminRooms(params, signal) {
  return apiClient.get("/admin/rooms", { params, signal });
}

// POST /api/v1/admin/rooms (SaveRoomRequest) — admin ห้ามส่ง branch_id (สาขาอื่น → 403) · 422 รายช่องใน fields
export function createRoom(body) {
  return apiClient.post("/admin/rooms", body);
}

// PUT /api/v1/admin/rooms/{id} — แทนที่ทั้งชุด: ไม่ส่ง status → available, ไม่ส่ง room_type_id/size_sqm → ถูกล้าง
// ต้องประกอบ body ด้วย buildSaveRoomPayload (utils/roomAdmin.js) เสมอ
export function updateRoom(roomId, body) {
  return apiClient.put(`/admin/rooms/${encodeURIComponent(roomId)}`, body);
}

// PATCH /api/v1/admin/rooms/{id}/status { status } — เปลี่ยนได้ทุกทิศ ไม่ตรวจใบจองที่ค้าง
export function updateRoomStatus(roomId, status) {
  return apiClient.patch(`/admin/rooms/${encodeURIComponent(roomId)}/status`, { status });
}

// DELETE /api/v1/admin/rooms/{id} -> 204 · soft delete (เลขห้องยังถูกจองไว้ ใช้ซ้ำไม่ได้) ไม่ตรวจใบจองที่ค้าง
export function deleteRoom(roomId) {
  return apiClient.delete(`/admin/rooms/${encodeURIComponent(roomId)}`);
}

// POST /api/v1/admin/rooms/{id}/image (multipart "image") — รูปปกรูปเดียว เขียนทับรูปเดิม · ไฟล์ผิด → 400
export function uploadRoomImage(roomId, file) {
  const form = new FormData();
  form.append("image", file);
  return apiClient.post(`/admin/rooms/${encodeURIComponent(roomId)}/image`, form);
}

// ---------------------------------------------------------------- สมาชิก (docs/task/frontend/15-admin-members.md)

// GET /api/v1/admin/members?search=&page=&page_size= -> { data: User[], meta } สมาชิกทั้งระบบ (ไม่กรองสาขา) สมัครล่าสุดก่อน
// search = ILIKE ในชื่อ/นามสกุล/อีเมล/เบอร์
export function listMembers(params, signal) {
  return apiClient.get("/admin/members", { params, signal });
}

// GET /api/v1/admin/members/{id}/bookings -> { data: Booking[], meta } เฉพาะใบในสาขาของ admin
// ไม่ใช่ member / ไม่มีจริง → 200 รายการว่าง (ไม่ใช่ 404) · id ผิดรูปแบบ → 400
export function listMemberBookings(memberId, params, signal) {
  return apiClient.get(`/admin/members/${encodeURIComponent(memberId)}/bookings`, { params, signal });
}
