import { apiClient } from "./client";

// GET /api/v1/me/notifications -> { data: { items: Notification[] (ไม่เกิน 30, ใหม่สุดก่อน), unread_count } }
export function getMyNotifications(signal) {
  return apiClient.get("/me/notifications", { signal });
}

// POST /api/v1/me/notifications/read {} = อ่านทุกรายการ -> 204 · ต้องส่ง JSON body เสมอ (ไม่มี body → 400)
// หมายเหตุ: ไม่ใช้แบบส่ง id รายการเดียว เพราะ Notification.id ที่ backend ส่งออกมี prefix "usr-" ผิด (spec AC-5)
// ส่งไปตรง ๆ จะได้ 400 — อ่านทั้งหมดเมื่อเปิดกล่องแจ้งเตือนจึงตรงไปตรงมากว่า
export function markAllNotificationsRead() {
  return apiClient.post("/me/notifications/read", {});
}

// GET /api/v1/me -> { data: User } (docs/task/frontend/16-member-profile.md, FE-81)
export function getMe(signal) {
  return apiClient.get("/me", { signal });
}

// PUT /api/v1/me -> { data: User } · first_name/last_name/phone บังคับทุกครั้ง
// UpdateProfileRequest เป็น additionalProperties: false → ส่งได้เฉพาะ field ใน schema (ส่งเกิน = 400)
// ไม่ส่ง avatar_url = คงค่าเดิม (เปลี่ยนรูปใช้ uploadAvatar ข้างล่าง)
// name_prefix ส่งเฉพาะเมื่อเลือกแล้ว (ไม่ส่ง = คงค่าเดิม · ส่ง '' = 422) — normalizeProfile ตัดค่าว่างออกให้แล้ว
export function updateMe({ name_prefix, first_name, last_name, phone }) {
  return apiClient.put("/me", { ...(name_prefix ? { name_prefix } : {}), first_name, last_name, phone });
}

// POST /api/v1/me/avatar (multipart field "image" · JPG/PNG/WEBP ≤ 5MB) -> { data: User } ที่ avatar_url เป็นรูปใหม่
// ทุก role ใช้ได้ · 400 = ไม่แนบไฟล์ / ชนิดไฟล์ผิด / ใหญ่เกิน (ข้อความไทยจาก backend)
export function uploadAvatar(file) {
  const form = new FormData();
  form.append("image", file);
  return apiClient.post("/me/avatar", form);
}

// POST /api/v1/me/password -> { data: { message } } · สำเร็จแล้ว backend เพิกถอน refresh token ทุกใบ
// current_password ส่งเฉพาะตอนกรอก — บัญชี OAuth ที่ยังไม่มีรหัสผ่านไม่ต้องส่ง (backend ตัดสินเอง — Gap 3)
export function changePassword({ current_password, new_password, confirm_password }) {
  const body = { new_password, confirm_password };
  if (current_password) body.current_password = current_password;
  return apiClient.post("/me/password", body);
}

// DELETE /api/v1/me/avatar -> { data: User } ที่ avatar_url ว่าง (backend 97c8278, 2026-12-15)
// ไม่มีรูปอยู่แล้วก็ตอบสำเร็จ (ไม่บันทึก log) · ทุก role ใช้ได้
export function deleteAvatar() {
  return apiClient.delete("/me/avatar");
}
