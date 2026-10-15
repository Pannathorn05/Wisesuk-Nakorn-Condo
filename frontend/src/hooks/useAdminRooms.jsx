import { useAsync } from "./useAsync";
import { listAdminRooms } from "../api/adminApi";
import { listRoomTypes } from "../api/roomApi";

export const ADMIN_ROOMS_PAGE_SIZE = 20;

// ตารางห้องของ admin (docs/task/frontend/13-admin-rooms.md FE-64) — ไม่ส่ง branch_id ให้ backend เลือกสาขาเอง
export function useAdminRooms({ stayType, page }) {
  const { data, loading, error, refetch } = useAsync(
    (signal) => listAdminRooms({ stay_type: stayType, page, page_size: ADMIN_ROOMS_PAGE_SIZE }, signal),
    [stayType, page]
  );
  return { rooms: data?.data ?? [], meta: data?.meta ?? null, loading, error, refetch };
}

// ประเภทห้องของสาขาตัวเองเท่านั้น (Gap 2) — backend รับประเภทของสาขาอื่นได้ และ id ที่ไม่มีจริงทำให้ 500
export function useBranchRoomTypes(branchId) {
  const { data, loading, error } = useAsync(
    (signal) => (branchId ? listRoomTypes({ branch_id: branchId }, signal).then((res) => res.data) : Promise.resolve([])),
    [branchId]
  );
  return { roomTypes: data || [], loading, error };
}
