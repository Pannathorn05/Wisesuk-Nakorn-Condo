import { useAsync } from "./useAsync";
import { listActivityLogs } from "../api/adminApi";

// หน้า Activity Log (docs/task/frontend/10-superadmin-activity-logs.md FE-47)
// ชื่อหน้าในภาพ 58 คือ "ประวัติการใช้งานของแอดมินแต่ละสาขา" + หัวคอลัมน์ "Admin" → กรอง actor_role=admin ตายตัว
// (Gap ข้อแรก) ถ้าทีมอยากเห็นทุกบทบาท แก้ค่านี้จุดเดียว
export const ACTIVITY_ACTOR_ROLE = "admin";
export const ACTIVITY_PAGE_SIZE = 20;

export function useActivityLogs({ branchId, search, page }) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      listActivityLogs(
        { actor_role: ACTIVITY_ACTOR_ROLE, branch_id: branchId, search, page, page_size: ACTIVITY_PAGE_SIZE },
        signal
      ),
    [branchId, search, page]
  );
  return { logs: data?.data ?? [], meta: data?.meta ?? null, loading, error, refetch };
}
