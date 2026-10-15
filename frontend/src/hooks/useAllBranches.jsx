import { useAsync } from "./useAsync";
import { listAllBranches } from "../api/superadminApi";
import { listAmenities } from "../api/amenityApi";

// backend เรียง `ORDER BY created_at` อย่างเดียว แต่ seed สร้างทุกสาขาใน transaction เดียว created_at เท่ากันหมด
// → พอแก้สาขาไหน (UPDATE) Postgres คืนลำดับใหม่ สาขาที่เพิ่งแก้กระโดดไปท้ายตาราง (เจอจริงตอน E2E)
// เรียงซ้ำฝั่ง client ด้วย created_at แล้วตามด้วย id ให้ลำดับคงที่ตามภาพ 56
function stableOrder(branches) {
  return [...branches].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
}

// ทุกสาขารวมที่ปิดใช้งาน — หน้ารายการสาขาของ superadmin (docs/task/frontend/09-superadmin-branches.md FE-40)
export function useAllBranches() {
  const { data, loading, error, refetch } = useAsync(
    (signal) => listAllBranches(signal).then((res) => stableOrder(res.data ?? [])),
    []
  );
  return { branches: data || [], loading, error, refetch };
}

// ข้อมูลหน้าแก้ไขสาขา (FE-41) — ไม่มี GET สาขาเดี่ยวฝั่ง superadmin และเส้นของ Guest คืน 404
// เมื่อสาขาปิดใช้งาน จึงดึงทั้งหมดแล้วหาตาม id เอง · ยิง amenities master คู่กันเพื่อทำ checkbox ครบทุกรายการ
// branch = null หลังโหลดเสร็จ แปลว่าไม่พบ id นี้ (not-found ฝั่ง client)
export function useBranchForEdit(branchId) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      Promise.all([listAllBranches(signal), listAmenities(signal)]).then(([branchRes, amenityRes]) => ({
        branch: (branchRes.data ?? []).find((b) => b.id === branchId) || null,
        amenities: amenityRes.data ?? [],
      })),
    [branchId]
  );
  return { branch: data?.branch ?? null, amenities: data?.amenities ?? [], loading, error, refetch };
}
