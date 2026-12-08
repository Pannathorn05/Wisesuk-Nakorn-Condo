// chip ใต้หัวข้อการ์ดผลลัพธ์ — ใช้เฉพาะ field ที่มีจริง (ดู Gap ใน docs/Task-FE/03-room-search.md)
// สิ่งอำนวยความสะดวกใช้ของ "ห้อง" (room.amenities ที่ GET /api/v1/rooms/search ส่งมาให้ทุกห้อง) ไม่ใช่ของสาขา
// ห้องที่ไม่มีสิ่งอำนวยความสะดวกจะไม่มี key amenities เลย (spec) จึงต้อง || []
export function getRoomChips(room) {
  const chips = [];

  if (room.room_type_name) chips.push(room.room_type_name);
  if (room.size_sqm) chips.push(`${room.size_sqm} ตร.ม.`);

  for (const amenity of room.amenities || []) {
    chips.push(amenity.name);
  }

  return chips;
}
