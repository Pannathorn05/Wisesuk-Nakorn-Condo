import { useAsync } from "./useAsync";
import { listAdminBookings } from "../api/adminApi";

export const ADMIN_BOOKINGS_PAGE_SIZE = 20;

// หน้าจัดการการจองของ admin (docs/task/frontend/12-admin-bookings.md FE-57)
// ไม่ส่ง branch_id — backend จำกัดเป็นสาขาของ admin คนนี้เอง · status "all" = ไม่ส่ง (ไม่กรอง)
export function useAdminBookings({ status, stayType, page }) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      listAdminBookings(
        {
          status: status === "all" ? "" : status,
          stay_type: stayType,
          page,
          page_size: ADMIN_BOOKINGS_PAGE_SIZE,
        },
        signal
      ),
    [status, stayType, page]
  );
  return { bookings: data?.data ?? [], meta: data?.meta ?? null, loading, error, refetch };
}
