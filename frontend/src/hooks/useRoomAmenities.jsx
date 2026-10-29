import { useAsync } from "./useAsync";
import { listAmenities } from "../api/amenityApi";
import { getRoom } from "../api/roomApi";

// ตัวเลือกสิ่งอำนวยความสะดวกในฟอร์มห้องของ admin
// - amenities: master ทั้งหมดจาก GET /amenities
// - selectedIds: ของเดิมของห้อง — GET /admin/rooms ไม่เติม amenities มาให้ จึงใช้ GET /rooms/{id} ของ Guest
//   (ห้องในสาขาที่ปิดใช้งานจะได้ 404 → error) · roomId ว่าง = ฟอร์มเพิ่มห้อง เริ่มจากไม่เลือกอะไร
export function useRoomAmenities(roomId) {
  const { data, loading, error, refetch } = useAsync(
    (signal) =>
      Promise.all([listAmenities(signal), roomId ? getRoom(roomId, signal) : Promise.resolve(null)]).then(([a, r]) => ({
        amenities: a.data || [],
        selectedIds: (r?.data?.amenities || []).map((x) => x.id),
      })),
    [roomId]
  );
  return { amenities: data?.amenities ?? [], selectedIds: data?.selectedIds ?? null, loading, error, refetch };
}
