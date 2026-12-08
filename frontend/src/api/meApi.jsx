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
// ไม่ส่ง avatar_url = คงค่าเดิม (สมาชิกยังไม่มี endpoint อัปโหลดรูป — Gap 2)
// name_prefix ส่งเฉพาะเมื่อเลือกแล้ว (ไม่ส่ง = คงค่าเดิม · ส่ง '' = 422) — normalizeProfile ตัดค่าว่างออกให้แล้ว
export function updateMe({ name_prefix, first_name, last_name, phone }) {
  return apiClient.put("/me", { ...(name_prefix ? { name_prefix } : {}), first_name, last_name, phone });
}

// POST /api/v1/me/password -> { data: { message } } · สำเร็จแล้ว backend เพิกถอน refresh token ทุกใบ
// current_password ส่งเฉพาะตอนกรอก — บัญชี OAuth ที่ยังไม่มีรหัสผ่านไม่ต้องส่ง (backend ตัดสินเอง — Gap 3)
export function changePassword({ current_password, new_password, confirm_password }) {
  const body = { new_password, confirm_password };
  if (current_password) body.current_password = current_password;
  return apiClient.post("/me/password", body);
}
