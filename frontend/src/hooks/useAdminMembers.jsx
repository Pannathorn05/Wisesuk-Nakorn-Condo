import { useCallback, useEffect, useRef, useState } from "react";
import { useAsync } from "./useAsync";
import { listMembers, listMemberBookings, listAdminRooms } from "../api/adminApi";

export const MEMBERS_PAGE_SIZE = 20;
export const MEMBER_BOOKINGS_PAGE_SIZE = 10;

// ตารางสมาชิก (docs/task/frontend/15-admin-members.md FE-77)
export function useAdminMembers({ search, page }) {
  const { data, loading, error, refetch } = useAsync(
    (signal) => listMembers({ search, page, page_size: MEMBERS_PAGE_SIZE }, signal),
    [search, page]
  );
  return { members: data?.data ?? [], meta: data?.meta ?? null, loading, error, refetch };
}

// ประวัติการจองรายคนใน modal (FE-78) — "โหลดเพิ่ม" ต่อท้ายหน้าถัดไป (Gap 7) จึงสะสมรายการเองแทน useAsync
export function useMemberBookings(memberId) {
  const [state, setState] = useState({ items: [], meta: null, loading: true, loadingMore: false, error: null, moreError: null });
  const controllerRef = useRef(null);

  const fetchPage = useCallback(
    (page) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setState((s) => (page === 1 ? { ...s, loading: true, error: null } : { ...s, loadingMore: true, moreError: null }));
      listMemberBookings(memberId, { page, page_size: MEMBER_BOOKINGS_PAGE_SIZE }, controller.signal)
        .then((res) => {
          setState((s) => ({
            ...s,
            items: page === 1 ? res.data : [...s.items, ...res.data.filter((b) => !s.items.some((x) => x.id === b.id))],
            meta: res.meta,
            loading: false,
            loadingMore: false,
          }));
        })
        .catch((err) => {
          if (err?.name === "AbortError") return;
          setState((s) => (page === 1 ? { ...s, loading: false, error: err } : { ...s, loadingMore: false, moreError: err }));
        });
    },
    [memberId]
  );

  useEffect(() => {
    fetchPage(1);
    return () => controllerRef.current?.abort();
  }, [fetchPage]);

  const hasMore = Boolean(state.meta && state.meta.page < state.meta.total_pages);
  return {
    ...state,
    hasMore,
    retry: () => fetchPage(1),
    loadMore: () => state.meta && fetchPage(state.meta.page + 1),
  };
}

// room_id → { building, floor } ของสาขาตัวเอง (Gap 3) — Booking ไม่มีอาคาร/ชั้น · ยิงครั้งเดียว พังก็ไม่กระทบการ์ด
export function useRoomLookup() {
  const { data } = useAsync(
    (signal) =>
      listAdminRooms({ page_size: 100 }, signal)
        .then((res) => Object.fromEntries((res.data || []).map((r) => [r.id, { building: r.building, floor: r.floor }])))
        .catch((err) => {
          if (err?.name === "AbortError") throw err;
          return {};
        }),
    []
  );
  return data || {};
}
