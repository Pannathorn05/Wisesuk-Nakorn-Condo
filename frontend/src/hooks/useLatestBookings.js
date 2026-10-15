import { useAsync } from "./useAsync";
import { listAdminBookings } from "../api/adminApi";

// จำนวนแถวในกล่อง "รายการจองล่าสุด" ของแดชบอร์ด admin (ภาพ 60) — Gap 2 ใน docs/task/frontend/11-admin-dashboard.md
export const LATEST_BOOKINGS_LIMIT = 5;

// ใบจองล่าสุดของสาขาตัวเอง (FE-54) — ไม่ส่ง branch_id ให้ backend เลือกสาขาของ admin คนนี้เอง
// state แยกจาก useAdminDashboard: กล่องนี้พังการ์ดตัวเลขยังโชว์ได้ และปุ่มลองใหม่ยิงเฉพาะเส้นนี้
export function useLatestBookings() {
  const { data, loading, error, refetch } = useAsync(
    (signal) => listAdminBookings({ page_size: LATEST_BOOKINGS_LIMIT }, signal).then((res) => res.data),
    []
  );

  return { bookings: data || [], loading, error, refetch };
}
