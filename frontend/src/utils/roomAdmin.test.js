import {
  formatRoomPrice,
  buildingOptions,
  roomToForm,
  parseRoomForm,
  buildCreateRoomPayload,
  buildSaveRoomPayload,
  getRoomStatusLabel,
} from "./roomAdmin";

// รูปร่างเดียวกับ GET /admin/rooms จริง (rm-004)
const ROOM = {
  id: "rm-004",
  branch_id: "brn-001",
  room_number: "511",
  building: "2",
  floor: 5,
  stay_type: "monthly",
  price: 2200,
  water_rate: 17,
  electric_rate: 7,
  room_type_id: "rmt-003",
  room_type_name: "ห้องเปล่า",
  size_sqm: 21,
  description: "",
  image_url: "http://localhost:8080/uploads/x.jpg",
  status: "occupied",
};

test("ราคา + หน่วยตาม stay_type", () => {
  expect(formatRoomPrice(2900, "monthly")).toBe("฿2,900/ด");
  expect(formatRoomPrice(500, "daily")).toBe("฿500/ว");
  expect(formatRoomPrice(undefined, "daily")).toBe("-");
});

test("ตัวเลือกอาคาร 1…building_count + ค่าเดิมที่อยู่นอกช่วง", () => {
  expect(buildingOptions(2)).toEqual(["1", "2"]);
  expect(buildingOptions(2, "B")).toEqual(["1", "2", "B"]);
  expect(buildingOptions(undefined)).toEqual(["1"]);
});

test("ฟอร์มเพิ่มห้องเติมค่าน้ำ/ไฟจากสาขา (ไม่ใช่ 7/17 ในภาพ)", () => {
  const form = roomToForm(null, { water_rate: 17, electric_rate: 7 });
  expect(form.water_rate).toBe("17");
  expect(form.electric_rate).toBe("7");
  expect(form.building).toBe("1");
});

test("ตรวจฟอร์มตามกติกา backend", () => {
  const { errors } = parseRoomForm({ ...roomToForm(null, {}), floor: "0", price: "0", water_rate: "-1", electric_rate: "" });
  expect(errors).toEqual({
    room_number: "กรุณากรอกข้อมูลนี้",
    floor: "ชั้นต้องมากกว่า 0",
    stay_type: "กรุณาเลือกประเภทการเข้าพัก",
    price: "ต้องเป็นตัวเลขมากกว่า 0",
    water_rate: "ค่าน้ำต้องไม่ติดลบ",
    electric_rate: "กรุณากรอกค่าไฟ (ใส่ 0 ได้)",
  });
  const ok = parseRoomForm({ ...roomToForm(ROOM), price: "3,100" });
  expect(ok.errors).toEqual({});
  expect(ok.values.price).toBe(3100);
});

test("payload เพิ่มห้อง: ไม่มี branch_id/status/image_url และไม่ส่ง room_type_id ว่าง", () => {
  const { values } = parseRoomForm({ ...roomToForm(null, { water_rate: 17, electric_rate: 7 }), room_number: "601", floor: "3", price: "650", stay_type: "daily" });
  const body = buildCreateRoomPayload(values);
  expect(body).toEqual({ room_number: "601", building: "1", floor: 3, stay_type: "daily", price: 650, water_rate: 17, electric_rate: 7, description: "" });
});

test("payload แก้ไข: คง status/size_sqm/room_type_id เดิม ไม่ส่ง image_url/amenity_ids/branch_id", () => {
  const { values } = parseRoomForm({ ...roomToForm(ROOM), price: "2500", description: "แอร์ พัดลม" });
  const body = buildSaveRoomPayload(ROOM, values);
  expect(body.status).toBe("occupied");
  expect(body.size_sqm).toBe(21);
  expect(body.room_type_id).toBe("rmt-003");
  expect(body.price).toBe(2500);
  expect(body.building).toBe("2");
  expect(body).not.toHaveProperty("image_url");
  expect(body).not.toHaveProperty("amenity_ids");
  expect(body).not.toHaveProperty("branch_id");
});

test("ป้ายสถานะห้อง", () => {
  expect(["available", "occupied", "maintenance"].map(getRoomStatusLabel)).toEqual(["ว่าง", "มีผู้เช่า", "ปิดปรับปรุง"]);
});

describe("amenity_ids ใน payload ห้อง", () => {
  const values = {
    room_number: "201",
    building: "1",
    floor: 2,
    stay_type: "daily",
    price: 950,
    water_rate: 18,
    electric_rate: 5,
    description: "",
    room_type_id: "",
  };

  it("ไม่ส่ง amenity_ids เมื่อยังโหลดของเดิมไม่ได้ (null) — backend คงของเดิม", () => {
    expect(buildCreateRoomPayload(values)).not.toHaveProperty("amenity_ids");
    expect(buildSaveRoomPayload({ status: "available" }, values, null)).not.toHaveProperty("amenity_ids");
  });

  it("ส่ง [] ได้เพื่อล้างทั้งหมด และตัด id ซ้ำ", () => {
    expect(buildCreateRoomPayload(values, []).amenity_ids).toEqual([]);
    expect(buildSaveRoomPayload({ status: "occupied" }, values, ["amn-1", "amn-1", "amn-2"]).amenity_ids).toEqual([
      "amn-1",
      "amn-2",
    ]);
  });
});
