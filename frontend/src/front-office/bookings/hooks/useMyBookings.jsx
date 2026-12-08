import { useEffect, useRef, useState } from "react";
import { useAsync } from "../../../hooks/useAsync";
import { listMyBookings, getBooking } from "../../../api/bookingApi";
import { getRoom } from "../../../api/roomApi";

export const MY_BOOKINGS_PAGE_SIZE = 10;

// รายการใบจองของตัวเอง GET /bookings (FE-87) — เรียงใหม่สุดก่อน · meta.total_items ใช้เป็น "จำนวนการจองทั้งหมด" ด้วย
export function useMyBookings(page) {
  const { data, loading, error, refetch } = useAsync(
    (signal) => listMyBookings({ page, page_size: MY_BOOKINGS_PAGE_SIZE }, signal),
    [page]
  );
  return { items: data?.data || [], meta: data?.meta || null, loading, error, refetch };
}

// รายละเอียดของใบ pending_payment ในหน้าปัจจุบัน (FE-88, Gap 1) เพื่อรู้ว่าถูกปฏิเสธไหม + เหตุผล
// คืน { [bookingId]: Booking | null } — ยังไม่มี key = กำลังโหลด · null = โหลดไม่สำเร็จ (การ์ดแสดง "รอชำระเงิน")
// ยิงเฉพาะใบ pending_payment เท่านั้น และยกเลิกคำขอเมื่อเปลี่ยนหน้า
export function usePendingDetails(items) {
  const [details, setDetails] = useState({});
  const ids = items.filter((b) => b.status === "pending_payment").map((b) => b.id);
  const key = ids.join(",");

  useEffect(() => {
    if (!key) return undefined;
    const controller = new AbortController();
    key.split(",").forEach((id) => {
      getBooking(id, controller.signal)
        .then((res) => setDetails((d) => ({ ...d, [id]: res?.data || null })))
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setDetails((d) => ({ ...d, [id]: null }));
        });
    });
    return () => controller.abort();
  }, [key]);

  return details;
}

// อาคาร/ชั้นของใบรายเดือน (FE-89, Gap 3) — GET /rooms/{id} ครั้งเดียวต่อห้อง cache ข้ามการเปลี่ยนหน้า
// คืน { [roomId]: { building, floor } | null } · 404 (ห้องถูกลบ/สาขาปิด) หรือพัง → null → การ์ดแสดง "-"
export function useRoomInfo(items) {
  const cache = useRef({});
  const requested = useRef(new Set());
  const [, setVersion] = useState(0);

  const roomIds = [...new Set(items.filter((b) => b.stay_type === "monthly" && b.room_id).map((b) => b.room_id))];
  const key = roomIds.join(",");

  useEffect(() => {
    if (!key) return;
    key.split(",").forEach((id) => {
      if (requested.current.has(id)) return;
      requested.current.add(id);
      getRoom(id)
        .then((res) => {
          const room = res?.data;
          cache.current[id] = room ? { building: room.building, floor: room.floor } : null;
        })
        .catch(() => {
          cache.current[id] = null;
        })
        .finally(() => setVersion((v) => v + 1));
    });
  }, [key]);

  return cache.current;
}
