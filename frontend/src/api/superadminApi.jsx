import { apiClient } from "./client";

// GET /api/v1/superadmin/staff -> { data: User[] } (รวมตัว superadmin เองด้วย)
export function listStaff(signal) {
  return apiClient.get("/superadmin/staff", { signal });
}

// GET /api/v1/superadmin/branches -> { data: Branch[] } รวมสาขาที่ปิดใช้งาน
// ใช้ทั้งแปลง branch_id -> ชื่อสาขาในตาราง และเติมตัวเลือกสาขาใน modal
export function listAllBranches(signal) {
  return apiClient.get("/superadmin/branches", { signal });
}

// POST /api/v1/superadmin/staff -> 201 User
// body: CreateStaffRequest {email, name_prefix, first_name, last_name, phone, branch_id} — name_prefix บังคับ (migration 0012)
// + replace_current_admin (optional) = ยืนยันปลดผู้ดูแลที่ดูแลสาขานี้อยู่ออก ไม่ส่งแล้วสาขามีคนดูแล → 422
// ไม่มีรหัสผ่าน: backend ตั้งรหัสตั้งต้นจาก env ให้เอง + must_change_password = true
export function createStaff(body) {
  return apiClient.post("/superadmin/staff", body);
}

// PUT /api/v1/superadmin/staff/{userID} -> 200 User
// body: UpdateStaffRequest ทุก field optional — branch_id ห้ามส่งเมื่อเป้าหมายเป็น superadmin
// admin: branch_id null/ไม่ส่ง = ปลดออกจากสาขา · replace_current_admin = แทนที่ผู้ดูแลเดิมของสาขาปลายทาง
export function updateStaff(userId, body) {
  return apiClient.put(`/superadmin/staff/${userId}`, body);
}

// DELETE /api/v1/superadmin/staff/{userID} -> 204 (soft delete) · 400 ถ้าลบบัญชีตัวเอง
export function deleteStaff(userId) {
  return apiClient.delete(`/superadmin/staff/${userId}`);
}

// ---------------------------------------------------------------- จัดการสาขา (docs/task/frontend/09-superadmin-branches.md)
// ทุกเส้นเขียนอยู่ใต้ /admin/branch* ใช้ร่วมกับ role admin — superadmin ต้องส่ง branch_id ทาง query เสมอ
// ไม่งั้นได้ 400 "กรุณาระบุสาขา (branch_id)"

// PUT /api/v1/admin/branch -> 200 Branch · แทนที่ทั้งชุด สร้าง body ด้วย buildUpdateBranchPayload เท่านั้น
export function updateBranch(branchId, body) {
  return apiClient.put("/admin/branch", body, { params: { branch_id: branchId } });
}

// PUT /api/v1/admin/branch/amenities -> 200 { data: Amenity[] } · แทนที่ทั้งชุด ([] = ล้างหมด)
export function setBranchAmenities(branchId, amenityIds) {
  return apiClient.put("/admin/branch/amenities", { amenity_ids: amenityIds }, { params: { branch_id: branchId } });
}

// PUT /api/v1/admin/branch/nearby -> 200 { data: NearbyPlace[] } · แทนที่ทั้งชุด "ทุกหมวด"
export function replaceBranchNearby(branchId, items) {
  return apiClient.put("/admin/branch/nearby", { items }, { params: { branch_id: branchId } });
}

// POST /api/v1/admin/branch/images/upload (multipart image) -> 201 { data: BranchImage }
export function uploadBranchImage(branchId, file) {
  const form = new FormData();
  form.append("image", file);
  return apiClient.post("/admin/branch/images/upload", form, { params: { branch_id: branchId } });
}

// DELETE /api/v1/admin/branch/images/{imageID} -> 204 · 404 ถ้ารูปไม่มีแล้ว/เป็นของสาขาอื่น
export function deleteBranchImage(branchId, imageId) {
  return apiClient.delete(`/admin/branch/images/${imageId}`, { params: { branch_id: branchId } });
}
