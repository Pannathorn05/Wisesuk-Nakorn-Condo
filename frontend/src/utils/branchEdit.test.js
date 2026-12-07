import {
  buildUpdateBranchPayload,
  parseDetailsForm,
  branchToDetailsForm,
  groupNearbyForEdit,
  flattenNearbyGroups,
  branchDetailItems,
  cleanNearbyRows,
} from "./branchEdit";

// ตัวอย่างรูปร่างเดียวกับ GET /superadmin/branches จริง (brn-001)
const BRANCH = {
  id: "brn-001",
  slug: "prachauthit-45",
  name: "วิเศษสุขนครคอนโด ประชาอุทิศ 45",
  tagline: "ใกล้ มจธ.",
  description: "รายละเอียด",
  address: "679 ประชาอุทิศ 45",
  phones: ["02-872-7800", "084-702-8970"],
  line_id: "@wisetsuk",
  email: "a@b.com",
  latitude: 13.65,
  longitude: 100.49,
  map_url: "https://maps.example",
  building_count: 2,
  floor_count: 5,
  daily_price_from: 500,
  monthly_price_min: 2200,
  monthly_price_max: 3400,
  water_rate: 17,
  electric_rate: 7,
  deposit: 0,
  advance_payment: 0,
  contract_fee: 500,
  cover_image_url: "",
  is_active: true,
  created_at: "x",
  updated_at: "x",
  amenities: [],
  images: [],
  nearby_places: [],
};

describe("buildUpdateBranchPayload", () => {
  test("คงค่าที่ฟอร์มไม่มีช่องไว้ครบ และไม่ส่ง key ที่ backend ไม่รับ", () => {
    const payload = buildUpdateBranchPayload(BRANCH, { water_rate: 20 });
    expect(payload).toMatchObject({
      name: BRANCH.name,
      tagline: BRANCH.tagline,
      description: BRANCH.description,
      email: BRANCH.email,
      latitude: 13.65,
      longitude: 100.49,
      map_url: BRANCH.map_url,
      advance_payment: 0,
      contract_fee: 500,
      water_rate: 20,
    });
    for (const key of ["cover_image_url", "id", "slug", "is_active", "created_at", "amenities", "images", "nearby_places"]) {
      expect(payload).not.toHaveProperty(key);
    }
  });

  test("ช่อง optional ที่เว้นว่าง (null) ต้องไม่ส่ง key ไม่ใช่ส่ง 0", () => {
    const payload = buildUpdateBranchPayload(BRANCH, { daily_price_from: null });
    expect(payload).not.toHaveProperty("daily_price_from");
    expect(payload.monthly_price_min).toBe(2200);
  });

  test("สาขาที่ไม่มีห้องรายวันตั้งแต่แรก ยังไม่มี daily_price_from หลังบันทึก", () => {
    const { daily_price_from, ...noDaily } = BRANCH;
    expect(buildUpdateBranchPayload(noDaily, {})).not.toHaveProperty("daily_price_from");
  });

  test("phones ส่ง [] เสมอเมื่อไม่มีเบอร์", () => {
    expect(buildUpdateBranchPayload({ ...BRANCH, phones: undefined }, {}).phones).toEqual([]);
  });
});

describe("parseDetailsForm", () => {
  test("แปลงฟอร์มจาก branch กลับได้ค่าเดิม", () => {
    const { values, errors } = parseDetailsForm(branchToDetailsForm(BRANCH));
    expect(errors).toEqual({});
    expect(values).toMatchObject({ daily_price_from: 500, floor_count: 5, phones: BRANCH.phones });
  });

  test("ตรวจกฎเดียวกับ backend", () => {
    const form = { ...branchToDetailsForm(BRANCH), floor_count: "0", water_rate: "-1", monthly_price_max: "1000" };
    const { errors } = parseDetailsForm(form);
    expect(Object.keys(errors).sort()).toEqual(["floor_count", "monthly_price_max", "water_rate"]);
  });
});

describe("nearby", () => {
  test("แก้หมวดเดียวแล้ว items ยังมีครบทุกหมวด รวมหมวดที่ไม่รู้จัก", () => {
    const groups = groupNearbyForEdit([
      { category: "hospital", name: "รพ. A", distance: "1 กม.", sort_order: 1 },
      { category: "education", name: "มจธ.", distance: "600 เมตร", sort_order: 1 },
      { category: "park", name: "สวน", distance: "", sort_order: 1 },
    ]);
    groups.hospital.push({ name: "รพ. B", distance: "2 กม." });
    const items = flattenNearbyGroups(groups);
    expect(items.map((i) => i.category).sort()).toEqual(["education", "hospital", "hospital", "park"]);
    expect(items.find((i) => i.name === "รพ. B").sort_order).toBe(2);
  });
});

test("branchDetailItems: ข้อความโหมดอ่านตามภาพ + สาขาไม่มีห้องรายวัน", () => {
  const items = Object.fromEntries(branchDetailItems({ ...BRANCH, daily_price_from: undefined, monthly_price_min: 2200, monthly_price_max: 3400 }));
  expect(items["รายวัน"]).toBe("ไม่มีห้องรายวัน");
  expect(items["รายเดือน"]).toBe("เริ่มต้น 2,200 - 3,400 บาท/เดือน");
  expect(items).not.toHaveProperty("ที่จอดรถ");
});

test("cleanNearbyRows: ตัดแถวว่างทั้งแถว + แถวไม่มีชื่อเป็น error พร้อมเลขแถว", () => {
  const { rows, errors } = cleanNearbyRows([
    { name: " มจธ. ", distance: "680 เมตร" },
    { name: "", distance: "" },
    { name: "", distance: "2 กม." },
  ]);
  expect(rows).toEqual([{ name: "มจธ.", distance: "680 เมตร" }, { name: "", distance: "2 กม." }]);
  expect(errors).toEqual({ 2: "รายการที่ 3 ยังไม่ได้กรอกชื่อสถานที่" });
});
