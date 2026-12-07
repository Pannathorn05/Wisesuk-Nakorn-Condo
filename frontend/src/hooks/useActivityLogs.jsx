import { useAsync } from "./useAsync";
import { listActivityLogs } from "../api/adminApi";

// หน้า Activity Log (docs/task/frontend/10-superadmin-activity-logs.md FE-47)
// แสดงทุกบทบาทเป็นค่าตั้งต้น (Gap ข้อแรก — เคาะแล้ว 2026-12) เพื่อให้การกระทำของ superadmin
// (ย้าย/ปลดผู้ดูแล แก้สาขา) ตรวจย้อนหลังได้ · กรองรายบทบาทได้จาก dropdown ในหน้า (role = "" คือทุกบทบาท)
export const ACTIVITY_ROLES = ["admin", "superadmin", "member"];
export const ACTIVITY_PAGE_SIZE = 20;

export function useActivityLogs({ role, branchId, search, page }) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      listActivityLogs(
        { actor_role: role || undefined, branch_id: branchId, search, page, page_size: ACTIVITY_PAGE_SIZE },
        signal
      ),
    [role, branchId, search, page]
  );
  return { logs: data?.data ?? [], meta: data?.meta ?? null, loading, error, refetch };
}
