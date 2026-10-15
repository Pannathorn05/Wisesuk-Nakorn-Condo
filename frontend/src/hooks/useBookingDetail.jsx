import { useAsync } from "./useAsync";
import { getBooking } from "../api/bookingApi";

// รายละเอียดใบจองใน modal "จัดการ" (FE-59) — bookingId ว่าง = modal ปิดอยู่ ไม่ยิงอะไร
export function useBookingDetail(bookingId) {
  const { data, loading, error, refetch } = useAsync(
    (signal) => (bookingId ? getBooking(bookingId, signal).then((res) => res.data) : Promise.resolve(null)),
    [bookingId]
  );
  return { booking: data, loading, error, refetch };
}
