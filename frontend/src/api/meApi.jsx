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
