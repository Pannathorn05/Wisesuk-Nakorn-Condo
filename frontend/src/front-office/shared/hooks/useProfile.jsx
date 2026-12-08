import { useEffect, useState } from "react";
import { useAsync } from "../../../hooks/useAsync";
import { getMe } from "../../../api/meApi";
import { listMyBookings } from "../../../api/bookingApi";

// ข้อมูลผู้ใช้จาก GET /me (FE-81) · setUser ใช้แทนค่าหลังบันทึกสำเร็จ โดยไม่ต้องยิง GET ซ้ำ
export function useProfile() {
  const { data, loading, error, refetch } = useAsync((signal) => getMe(signal).then((res) => res.data));
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(data);
  }, [data]);

  return { user: user || data, loading, error, refetch, setUser };
}

// จำนวนการจองทั้งหมด = meta.total_items ของ GET /bookings (ขอแค่ 1 รายการ) — Gap 9
// พังแล้วคืน null ให้การ์ดแสดง "-" แทน ไม่ลากทั้งหน้าไป error
export function useMyBookingCount() {
  const { data, loading, error } = useAsync((signal) =>
    listMyBookings({ page: 1, page_size: 1 }, signal).then((res) => res?.meta?.total_items ?? 0)
  );
  return { count: error ? null : data, loading };
}
