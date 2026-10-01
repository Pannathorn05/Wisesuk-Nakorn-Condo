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
