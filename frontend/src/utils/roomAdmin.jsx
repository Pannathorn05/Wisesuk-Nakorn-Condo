import { formatPrice } from "./formatPrice";

// logic ของหน้าจัดการห้องพัก (docs/task/frontend/13-admin-rooms.md) แยกจาก component เพื่อ unit test ได้

// RoomStatus → ป้ายตามภาพ 62 ③
export const ROOM_STATUS_OPTIONS = [
  { value: "available", label: "ว่าง" },
  { value: "occupied", label: "มีผู้เช่า" },
  { value: "maintenance", label: "ปิดปรับปรุง" },
];

export function getRoomStatusLabel(status) {
  return ROOM_STATUS_OPTIONS.find((o) => o.value === status)?.label || status || "-";
}

export const STAY_TYPE_OPTIONS = [
  { value: "daily", label: "รายวัน" },
  { value: "monthly", label: "รายเดือน" },
];

// "฿2,900/ด" / "฿500/ว" ตามภาพ (Gap 9) — หน่วยยึด stay_type จริง
export function formatRoomPrice(price, stayType) {
  const text = formatPrice(price);
  if (text === "-") return text;
  const unit = stayType === "daily" ? "/ว" : stayType === "monthly" ? "/ด" : "";
  return `฿${text}${unit}`;
}

export function roomPriceTitle(stayType) {
  return stayType === "daily" ? "ต่อคืน" : stayType === "monthly" ? "ต่อเดือน" : "";
}

// ตัวเลือก "อาคาร" (Gap 5): 1…building_count ของสาขา + ค่าเดิมของห้องถ้าอยู่นอกช่วง (ไม่ให้หายตอนแก้ไข)
export function buildingOptions(buildingCount, current) {
  const n = Number.isInteger(buildingCount) && buildingCount > 0 ? buildingCount : 1;
  const options = Array.from({ length: n }, (_, i) => String(i + 1));
  if (current && !options.includes(String(current))) options.push(String(current));
  return options;
}

const numText = (v) => (v === undefined || v === null ? "" : String(v));

// ค่าเริ่มของฟอร์ม — แก้ไข = ค่าเดิมของห้อง · เพิ่ม = ช่องว่าง + ค่าน้ำ/ไฟจากสาขา (Gap 4 ไม่เลียน 7/17 ในภาพ)
export function roomToForm(room, branch) {
  if (room) {
    return {
      building: room.building || "1",
      room_number: room.room_number || "",
      floor: numText(room.floor),
      price: numText(room.price),
      water_rate: numText(room.water_rate),
      electric_rate: numText(room.electric_rate),
      stay_type: room.stay_type || "",
      room_type_id: room.room_type_id || "",
      description: room.description || "",
    };
  }
  return {
    building: "1",
    room_number: "",
    floor: "",
    price: "",
    water_rate: numText(branch?.water_rate),
    electric_rate: numText(branch?.electric_rate),
    stay_type: "",
    room_type_id: "",
    description: "",
  };
}

function toNumber(text) {
  const t = String(text ?? "").replace(/,/g, "").trim();
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

// ตรวจกติกาเดียวกับ backend (SaveRoomRequest) ก่อนยิง — ข้อความเดียวกับที่ backend ตอบ 422
export function parseRoomForm(form) {
  const errors = {};
  const values = {};

  const roomNumber = form.room_number.trim();
  if (!roomNumber) errors.room_number = "กรุณากรอกข้อมูลนี้";
  else if (roomNumber.length > 20) errors.room_number = "เลขห้องยาวได้ไม่เกิน 20 ตัวอักษร";
  values.room_number = roomNumber;

  values.building = String(form.building || "1").trim() || "1";

  const floor = toNumber(form.floor);
  if (floor === null || !Number.isInteger(floor) || floor < 1) errors.floor = "ชั้นต้องมากกว่า 0";
  values.floor = floor;

  if (!["daily", "monthly"].includes(form.stay_type)) errors.stay_type = "กรุณาเลือกประเภทการเข้าพัก";
  values.stay_type = form.stay_type;

  const price = toNumber(form.price);
  if (price === null || Number.isNaN(price) || price <= 0) errors.price = "ต้องเป็นตัวเลขมากกว่า 0";
  values.price = price;

  // ค่าน้ำ/ไฟบังคับกรอก (ใส่ 0 ได้) — ถ้าปล่อยว่างตอนแก้ไข PUT จะทำให้กลายเป็น 0 โดยไม่ตั้งใจ
  const water = toNumber(form.water_rate);
  if (water === null || Number.isNaN(water)) errors.water_rate = "กรุณากรอกค่าน้ำ (ใส่ 0 ได้)";
  else if (water < 0) errors.water_rate = "ค่าน้ำต้องไม่ติดลบ";
  values.water_rate = water;

  const electric = toNumber(form.electric_rate);
  if (electric === null || Number.isNaN(electric)) errors.electric_rate = "กรุณากรอกค่าไฟ (ใส่ 0 ได้)";
  else if (electric < 0) errors.electric_rate = "ค่าไฟต้องไม่ติดลบ";
  values.electric_rate = electric;

  values.description = form.description.trim();
  values.room_type_id = form.room_type_id || "";

  return { values, errors };
}

// body ของ POST /admin/rooms — admin ห้ามส่ง branch_id · ไม่ส่ง status (= available) · ไม่ส่ง room_type_id ถ้าไม่เลือก
// amenityIds: array = แทนที่สิ่งอำนวยความสะดวกทั้งชุด ([] = ล้างหมด) · null = ไม่ส่ง amenity_ids (backend คงของเดิม)
//   ส่ง null เมื่อโหลดของเดิมไม่สำเร็จ ไม่งั้นการบันทึกจะล้างรายการเดิมของห้องทิ้ง
export function buildCreateRoomPayload(values, amenityIds = null) {
  const body = {
    room_number: values.room_number,
    building: values.building,
    floor: values.floor,
    stay_type: values.stay_type,
    price: values.price,
    water_rate: values.water_rate,
    electric_rate: values.electric_rate,
    description: values.description,
  };
  if (values.room_type_id) body.room_type_id = values.room_type_id;
  if (Array.isArray(amenityIds)) body.amenity_ids = [...new Set(amenityIds)];
  return body;
}

// body ของ PUT /admin/rooms/{id} (แทนที่ทั้งชุด — Gap 3) merge จาก Room เดิม:
//   ส่งเสมอ: status เดิม (ไม่งั้นกลับเป็น available), size_sqm เดิม, room_type_id (จากฟอร์มซึ่งเติมค่าเดิมไว้)
//   ไม่ส่ง:  image_url (อัปโหลดแยก), branch_id (ถูกเมินอยู่แล้ว), amenity_ids เมื่อ amenityIds = null (คงเดิม)
export function buildSaveRoomPayload(room, values, amenityIds = null) {
  const body = buildCreateRoomPayload(values, amenityIds);
  body.status = room.status;
  if (room.size_sqm !== undefined && room.size_sqm !== null) body.size_sqm = room.size_sqm;
  return body;
}
