import { formatPrice } from "./formatPrice";
import { formatPhone } from "./phone";

// logic ล้วนของหน้าแก้ไขสาขา (docs/task/frontend/09-superadmin-branches.md FE-42/FE-44)
// แยกออกจาก component เพื่อเขียน unit test ได้ — โดยเฉพาะ buildUpdateBranchPayload ที่ผิดนิดเดียวข้อมูลจริงหาย

// ฟิลด์ที่ UpdateBranchRequest รับ (additionalProperties: false — ส่ง key อื่นเช่น slug/id จะได้ 422)
// แยก 2 กลุ่มเพราะ backend "แทนที่ทั้งชุด": ไม่ส่ง = ล้างค่า
const ALWAYS_SENT = [
  "name", "tagline", "description", "address", "phones", "line_id", "email", "map_url",
  "building_count", "floor_count", "water_rate", "electric_rate", "deposit", "advance_payment", "contract_fee",
];
// nullable — ไม่มี key ใน Branch = ไม่มีค่า (เช่น brn-002 ไม่มี daily_price_from = ไม่มีห้องรายวัน)
// ต้อง "ไม่ส่ง key" ด้วย ห้ามส่ง 0 ไม่งั้นหน้า Guest จะขึ้นว่ามีห้องรายวันราคา 0 บาท
const OPTIONAL = ["latitude", "longitude", "daily_price_from", "monthly_price_min", "monthly_price_max"];

// ช่องในการ์ด "รายละเอียดสาขา" (ภาพ 57) — "ที่จอดรถ" ตัดออกเพราะไม่มี field รองรับ (ดู Gap)
export const DETAIL_FIELDS = [
  { key: "daily_price_from", label: "รายวัน (เริ่มต้น บาท/วัน)", type: "number", optional: true },
  { key: "monthly_price_min", label: "รายเดือน ต่ำสุด (บาท/เดือน)", type: "number", optional: true },
  { key: "monthly_price_max", label: "รายเดือน สูงสุด (บาท/เดือน)", type: "number", optional: true },
  { key: "deposit", label: "เงินประกัน (บาท)", type: "number" },
  { key: "water_rate", label: "ค่าน้ำ (บาท/ยูนิต)", type: "number", min: 0 },
  { key: "electric_rate", label: "ค่าไฟ (บาท/ยูนิต)", type: "number", min: 0 },
  { key: "building_count", label: "จำนวนตึก", type: "integer", min: 1 },
  { key: "floor_count", label: "ชั้น/ตึก", type: "integer", min: 1 },
  { key: "line_id", label: "Line", type: "text" },
  { key: "phones", label: "เบอร์โทรศัพท์ (คั่นด้วย ,)", type: "phones" },
  { key: "address", label: "ที่อยู่", type: "textarea" },
];

const isMissing = (v) => v === undefined || v === null;

// โหมดอ่าน: รวมช่องเป็นข้อความแบบในภาพ 57/65 ("เริ่มต้น 2,200 - 3,400 บาท/เดือน", "2 ตึก 5 ชั้น/ตึก")
// ใช้ร่วมกันทั้งหน้าแก้ไขสาขาของ superadmin และหน้ารายละเอียดสาขาของ admin
// "ที่จอดรถ" ไม่มี field ใน Branch จึงไม่แสดง (ห้าม hardcode "ฟรี" — ดู Gap ของ 09-superadmin-branches.md)
export function branchDetailItems(b) {
  const has = (v) => v !== undefined && v !== null;
  let monthly = "ไม่มีห้องรายเดือน";
  if (has(b.monthly_price_min) && has(b.monthly_price_max) && b.monthly_price_max !== b.monthly_price_min) {
    monthly = `เริ่มต้น ${formatPrice(b.monthly_price_min)} - ${formatPrice(b.monthly_price_max)} บาท/เดือน`;
  } else if (has(b.monthly_price_min)) {
    monthly = `เริ่มต้น ${formatPrice(b.monthly_price_min)} บาท/เดือน`;
  }
  return [
    ["รายวัน", has(b.daily_price_from) ? `เริ่มต้น ${formatPrice(b.daily_price_from)} บาท/วัน` : "ไม่มีห้องรายวัน"],
    ["รายเดือน", monthly],
    ["เงินประกัน", `${formatPrice(b.deposit)} บาท`],
    ["ค่าน้ำ", `${b.water_rate} บาท/ยูนิต`],
    ["ค่าไฟ", `${b.electric_rate} บาท/ยูนิต`],
    ["จำนวนตึก", `${b.building_count} ตึก ${b.floor_count} ชั้น/ตึก`],
    ["Line", b.line_id || "-"],
    ["เบอร์โทรศัพท์", (b.phones || []).map(formatPhone).join(", ") || "-"],
  ];
}

// Branch -> ค่าเริ่มต้นของฟอร์ม (string ทุกช่อง เพราะผูกกับ <input>)
export function branchToDetailsForm(branch) {
  const form = {};
  for (const { key, type } of DETAIL_FIELDS) {
    const value = branch?.[key];
    if (type === "phones") form[key] = (value || []).join(", ");
    else form[key] = isMissing(value) ? "" : String(value);
  }
  return form;
}

export function splitPhones(text) {
  return String(text || "")
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

// ตรวจฟอร์มให้ตรงกฎ backend (SPEC AC-26) ก่อนยิง → { values, errors }
// values: ตัวเลขเป็น number, ช่อง optional ที่เว้นว่างเป็น null
export function parseDetailsForm(form) {
  const values = {};
  const errors = {};

  for (const { key, type, optional, min } of DETAIL_FIELDS) {
    const raw = String(form[key] ?? "").trim();

    if (type === "phones") {
      values[key] = splitPhones(raw);
      continue;
    }
    if (type === "text" || type === "textarea") {
      values[key] = raw;
      continue;
    }

    if (raw === "") {
      if (optional) values[key] = null;
      else errors[key] = "กรุณากรอกข้อมูล";
      continue;
    }
    const num = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(num)) {
      errors[key] = "กรุณากรอกเป็นตัวเลข";
    } else if (type === "integer" && !Number.isInteger(num)) {
      errors[key] = "กรุณากรอกเป็นจำนวนเต็ม";
    } else if (min !== undefined && num < min) {
      errors[key] = min === 0 ? "ต้องไม่ติดลบ" : `ต้องมีค่าอย่างน้อย ${min}`;
    } else {
      values[key] = num;
    }
  }

  const { monthly_price_min: lo, monthly_price_max: hi } = values;
  if (!isMissing(lo) && !isMissing(hi) && hi < lo && !errors.monthly_price_max) {
    errors.monthly_price_max = "ราคาสูงสุดต้องไม่น้อยกว่าราคาต่ำสุด";
  }

  return { values, errors };
}

// สร้าง body ของ PUT /admin/branch โดย "merge" จาก Branch ก้อนล่าสุด แล้วทับเฉพาะช่องที่แก้
// (Gap ข้อแรก: prototype ไม่มีช่องชื่อ/พิกัด/contract_fee ฯลฯ ถ้าส่งแค่ช่องในฟอร์ม ข้อมูลพวกนั้นจะถูกล้างจริง)
// - ไม่ส่ง cover_image_url เด็ดขาด = คงรูปปกเดิม
// - phones ส่ง [] เสมอถ้าว่าง (ไม่ส่งเลยอาจได้ 500)
// - ช่อง optional ที่เป็น null → ไม่ใส่ key
export function buildUpdateBranchPayload(branch, values = {}) {
  const merged = { ...branch, ...values };
  const payload = {};

  for (const key of ALWAYS_SENT) {
    if (!isMissing(merged[key])) payload[key] = merged[key];
  }
  for (const key of OPTIONAL) {
    if (!isMissing(merged[key])) payload[key] = merged[key];
  }
  payload.phones = Array.isArray(merged.phones) ? merged.phones : [];
  return payload;
}

// ---------------------------------------------------------------- สถานที่ใกล้เคียง

// ลำดับกล่องตามภาพ 57 (category เป็น free text — ค่าที่ข้อมูลจริงใช้)
export const NEARBY_CATEGORIES = [
  { key: "education", label: "สถานศึกษา" },
  { key: "shopping", label: "ห้างสรรพสินค้าและแหล่งช้อปปิ้ง" },
  { key: "hospital", label: "โรงพยาบาล" },
];

// NearbyPlace[] -> { [category]: [{ name, distance }] } เรียงตาม sort_order
// หมวดอื่นที่ไม่อยู่ใน NEARBY_CATEGORIES ถูกเก็บไว้ด้วย เพื่อส่งคืนตอนบันทึก (ไม่ทำหาย)
export function groupNearbyForEdit(places) {
  const groups = Object.fromEntries(NEARBY_CATEGORIES.map((c) => [c.key, []]));
  const sorted = [...(places || [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  for (const p of sorted) {
    const key = p.category || "";
    if (!groups[key]) groups[key] = [];
    groups[key].push({ name: p.name, distance: p.distance || "" });
  }
  return groups;
}

// groups -> items ของ PUT /admin/branch/nearby — ต้องรวม "ทุกหมวด" เสมอ เพราะ backend แทนที่ทั้งชุด
// sort_order = ลำดับในกล่อง (เริ่ม 1; 0 แปลว่าให้ backend ใช้ลำดับใน array ซึ่งข้ามหมวด)
export function flattenNearbyGroups(groups) {
  const items = [];
  for (const [category, rows] of Object.entries(groups)) {
    rows.forEach((row, i) => {
      items.push({ category, name: row.name.trim(), distance: row.distance.trim(), sort_order: i + 1 });
    });
  }
  return items;
}

// แถวของหมวดเดียวก่อนบันทึก (หน้า admin ภาพ 68): แถวที่ว่างทั้งสองช่องตัดทิ้ง · มีระยะทางแต่ไม่มีชื่อ = error รายแถว
// คืน { rows: แถวที่จะส่ง, errors: { [index ในแถวเดิม]: ข้อความ } }
export function cleanNearbyRows(rows) {
  const errors = {};
  const kept = [];
  (rows || []).forEach((r, i) => {
    const name = String(r.name || "").trim();
    const distance = String(r.distance || "").trim();
    if (!name && !distance) return;
    if (!name) errors[i] = `รายการที่ ${i + 1} ยังไม่ได้กรอกชื่อสถานที่`;
    kept.push({ name, distance });
  });
  return { rows: kept, errors };
}

// ---------------------------------------------------------------- รูปภาพ

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateImageFile(file) {
  if (!IMAGE_TYPES.includes(file.type)) return "รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP";
  if (file.size > IMAGE_MAX_BYTES) return "ไฟล์ต้องมีขนาดไม่เกิน 5MB";
  return "";
}
