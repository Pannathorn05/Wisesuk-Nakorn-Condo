import { useAsync } from "./useAsync";
import { getBranch } from "../api/branchApi";
import { listAmenities } from "../api/amenityApi";

// ข้อมูลหน้ารายละเอียดสาขาของ admin (docs/task/frontend/14-admin-branch.md FE-71)
// ไม่มี GET /admin/branch และ admin เรียก /superadmin/branches ได้ 403 → ใช้ GET /branches/{id} ของ Guest
// (สาขาที่ปิดใช้งานจะได้ 404 — Gap 2) · branchId ว่าง = บัญชีไม่ได้ผูกสาขา ไม่ยิงอะไร
export function useAdminBranch(branchId) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      branchId
        ? Promise.all([getBranch(branchId, signal), listAmenities(signal)]).then(([b, a]) => ({
            branch: b.data,
            amenities: a.data || [],
          }))
        : Promise.resolve(null),
    [branchId]
  );
  return { branch: data?.branch ?? null, amenities: data?.amenities ?? [], loading, error, refetch };
}
