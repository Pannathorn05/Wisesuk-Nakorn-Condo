import { getBookingStatus, getStayTypeLabel } from "./bookingFormat";
import { formatPrice } from "./formatPrice";
import { getRoomStatusLabel } from "./roomAdmin";
import { namePrefixLabel } from "./namePrefix";
import { formatPhone } from "./phone";

// แปลค่า ActivityAction (enum อังกฤษจาก backend) เป็นข้อความไทย — ใช้ทั้งกล่อง "กิจกรรมล่าสุด" และหน้า Activity Log
// ครบ 33 ค่าตาม enum (เติม auth.login_failed / auth.logout / admin.unassign เมื่อ 2026-12 · user.change_password_failed 2026-12-18 ตาม backend c2f2b63)
// ต้องครบทุกค่าใน enum ของ docs/openapi.yaml — ถ้า backend เพิ่มค่าใหม่ทีหลังจะตกไปที่ fallback
// (คืนค่า enum ดิบ) ดีกว่าโชว์ช่องว่าง แต่ควรกลับมาเติมตารางนี้ให้ครบเมื่อรู้ว่ามีค่าใหม่
const ACTION_LABELS = {
  "auth.register": "สมัครสมาชิก",
  "auth.login": "เข้าสู่ระบบ",
  "auth.login_failed": "เข้าสู่ระบบไม่สำเร็จ",
  "auth.logout": "ออกจากระบบ",
  "auth.oauth_register": "สมัครสมาชิกผ่านบัญชีภายนอก",
  "auth.oauth_login": "เข้าสู่ระบบผ่านบัญชีภายนอก",
  "auth.oauth_link": "เชื่อมบัญชีภายนอก",
  "user.update_profile": "แก้ไขข้อมูลส่วนตัว",
  "user.change_password": "เปลี่ยนรหัสผ่าน",
  "user.change_password_failed": "เปลี่ยนรหัสผ่านไม่สำเร็จ",
  "booking.create": "สร้างการจอง",
  "booking.submit_payment": "แจ้งชำระเงิน",
  "booking.cancel": "ยกเลิกการจอง",
  "booking.approve": "อนุมัติการจอง",
  "booking.reject": "ปฏิเสธการจอง",
  "booking.set_appointment": "นัดหมายทำสัญญา",
  "room.create": "เพิ่มห้องพัก",
  "room.update": "แก้ไขข้อมูลห้องพัก",
  "room.update_status": "เปลี่ยนสถานะห้องพัก",
  "room.update_image": "เปลี่ยนรูปห้องพัก",
  "room.add_image": "เพิ่มรูปห้องพัก",
  "room.delete_image": "ลบรูปห้องพัก",
  "room.delete": "ลบห้องพัก",
  "branch.update": "แก้ไขข้อมูลสาขา",
  "branch.set_amenities": "ตั้งค่าสิ่งอำนวยความสะดวกของสาขา",
  "branch.update_nearby": "แก้ไขสถานที่ใกล้เคียงของสาขา",
  "branch.update_cover": "เปลี่ยนรูปปกสาขา",
  "branch.add_image": "เพิ่มรูปสาขา",
  "branch.delete_image": "ลบรูปสาขา",
  "admin.create": "เพิ่มบัญชีผู้ดูแล",
  "admin.update": "แก้ไขบัญชีผู้ดูแล",
  "admin.delete": "ลบบัญชีผู้ดูแล",
  "admin.unassign": "ปลดผู้ดูแลออกจากสาขา",
};

// ActorRole ใช้ enum เดียวกับ UserRole (member/admin/superadmin)
const ROLE_LABELS = {
  member: "สมาชิก",
  admin: "Admin",
  superadmin: "Superadmin",
};

export function getActionLabel(action) {
  return ACTION_LABELS[action] || action;
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role;
}

// รายละเอียดจาก ActivityLog.detail — key ต่อ action ตาม backend/docs/05-reporting/002-activity-log/spec.md
// log เก่าที่ยังไม่มี key พวกนี้ → คืน "" แสดงแค่ชื่อ action · id ภายใน (room_image_id, image_url) จงใจไม่แสดง
//
// branchName: ฟังก์ชัน id → ชื่อสาขา (จาก makeBranchNamer) ใช้กับ key ที่เก็บเป็น branch_id
// ไม่ส่งมา/หาไม่เจอ → ไม่แสดงชื่อสาขา ดีกว่าโชว์ id ดิบอย่าง brn-002
const LOGIN_FAILED_REASONS = {
  unknown_email: "ไม่พบอีเมลนี้",
  wrong_password: "รหัสผ่านไม่ถูกต้อง",
  no_password: "บัญชีนี้ยังไม่ได้ตั้งรหัสผ่าน",
  rate_limited: "ลองผิดเกินจำนวนครั้ง",
  // backend ใช้ค่านี้ทั้งบัญชีที่ถูกระงับ และ admin ที่ยังไม่มีสาขา (usable() ใน account/service.go)
  account_disabled: "บัญชีใช้งานไม่ได้",
};

// user.change_password_failed (backend c2f2b63): ผิดครบ 5 ครั้งใน 15 นาที → sessions_revoked = true (เพิกถอน refresh token ทุกใบ)
const CHANGE_PASSWORD_FAILED_REASONS = {
  wrong_password: "รหัสผ่านเดิมไม่ถูกต้อง",
  rate_limited: "กรอกรหัสเดิมผิดเกินจำนวนครั้ง ถูกระงับชั่วคราว",
};

const DETAIL_FORMATTERS = {
  "auth.login_failed": (d) => join(d.email, LOGIN_FAILED_REASONS[d.reason] && `(${LOGIN_FAILED_REASONS[d.reason]})`),
  "auth.oauth_register": (d) => d.provider,
  "auth.oauth_login": (d) => d.provider,
  "auth.oauth_link": (d) => d.provider,
  "user.change_password": (d) => d.first_set === true && "(ตั้งรหัสผ่านครั้งแรก)",
  "user.change_password_failed": (d) =>
    join(
      CHANGE_PASSWORD_FAILED_REASONS[d.reason] && `(${CHANGE_PASSWORD_FAILED_REASONS[d.reason]})`,
      d.sessions_revoked === true && "· ออกจากระบบทุกอุปกรณ์"
    ),
  "booking.create": (d) => join(d.code, roomNo(d), d.stay_type && `(${getStayTypeLabel(d.stay_type)})`),
  "booking.submit_payment": (d) =>
    join(d.code, roomNo(d), d.amount != null && `ยอด ${formatPrice(Number(d.amount))} บาท`),
  "booking.cancel": (d) => join(d.code, roomNo(d)),
  "booking.approve": (d) => join(d.code, roomNo(d)),
  "booking.reject": (d) => join(d.code, roomNo(d)),
  "booking.set_appointment": (d) =>
    join(d.code, roomNo(d), d.appointment_at && `วันที่ ${formatActivityTime(d.appointment_at)}`),
  "room.create": (d) => roomNo(d),
  "room.update": (d) => roomNo(d),
  "room.update_image": (d) => roomNo(d),
  "room.add_image": (d) => roomNo(d),
  "room.delete_image": (d) => roomNo(d),
  "room.update_status": (d) => join(roomNo(d), d.status && `เป็น "${getRoomStatusLabel(d.status)}"`),
  "room.delete": (d) => roomNo(d),
  "branch.update": (d) => d.name,
  "branch.set_amenities": (d) => {
    const n = Array.isArray(d.amenity_ids) ? d.amenity_ids.length : d.count;
    return n != null && `(${n} รายการ)`;
  },
  "branch.update_nearby": (d) => d.count != null && `(${d.count} แห่ง)`,
  "admin.create": (d, branchName) => join(person(d), inBranch(d.branch_id, branchName)),
  "admin.update": (d, branchName) => {
    const hasBranchKeys = "from_branch_id" in d || "to_branch_id" in d;
    const move = hasBranchKeys && d.from_branch_id !== d.to_branch_id ? branchMove(d, branchName) : "";
    // log เก่าไม่มี changes — มีแค่ is_active ให้ดู
    const legacyStatus = !d.changes && typeof d.is_active === "boolean" && (d.is_active ? "(เปิดใช้งาน)" : "(ปิดใช้งาน)");
    return join(d.email, move, legacyStatus, d.password_reset === true && "· ตั้งรหัสผ่านใหม่");
  },
  // email/name ของคนที่ถูกปลด มีตั้งแต่ backend 97c8278 (2026-12-15) · log ก่อนหน้านั้นมีแค่สาขา → แสดงแบบเดิม
  "admin.unassign": (d, branchName) =>
    join(
      person(d),
      person(d) ? inBranch(d.from_branch_id, branchName) : branchName?.(d.from_branch_id),
      d.reason === "replaced" && "(มีผู้ดูแลคนใหม่แทน)"
    ),
  "admin.delete": (d, branchName) => join(person(d), inBranch(d.branch_id, branchName)),
};

function join(...parts) {
  return parts.filter(Boolean).join(" ");
}

function roomNo(d) {
  return d.room_number && `ห้อง ${d.room_number}`;
}

function person(d) {
  if (d.name && d.email) return `${d.name} (${d.email})`;
  return d.name || d.email;
}

function inBranch(id, branchName) {
  const name = id && branchName?.(id);
  return name && `สาขา ${name}`;
}

function branchMove(d, branchName) {
  const from = d.from_branch_id && (branchName?.(d.from_branch_id) || "สาขาเดิม");
  const to = d.to_branch_id && (branchName?.(d.to_branch_id) || "สาขาใหม่");
  if (from && to) return `ย้ายจาก ${from} → ${to}`;
  if (from) return `ปลดออกจาก ${from}`;
  return to && `กำหนดสาขา ${to}`;
}

// สร้าง branchName จากรายการสาขาที่หน้านั้นโหลดไว้อยู่แล้ว
// รับได้ทั้ง Branch ({id, name}) และ BranchStats ของแดชบอร์ด ({branch_id, branch_name})
export function makeBranchNamer(branches) {
  const map = new Map((branches || []).map((b) => [b.id ?? b.branch_id, b.name ?? b.branch_name]));
  return (id) => map.get(id);
}

export function getActionDetail(activity, branchName) {
  const format = DETAIL_FORMATTERS[activity?.action];
  const detail = activity?.detail;
  if (!format || !detail || typeof detail !== "object") return "";
  return format(detail, branchName) || "";
}

// "เพิ่มห้องพัก ห้อง A-101" — ชื่อ action ตามด้วยรายละเอียด (ถ้ามี)
export function formatActionWithDetail(activity, branchName) {
  return join(getActionLabel(activity.action), getActionDetail(activity, branchName));
}

// ---- detail.changes = { field: { from, to } } (audit.Changes ของ backend — มีเฉพาะฟิลด์ที่ค่าเปลี่ยนจริง)
// ลำดับใน object นี้ = ลำดับที่แสดง · show: true = โชว์ค่า "ก่อน → หลัง" (ค่าสั้น) ไม่งั้นบอกแค่ว่าแก้ฟิลด์นั้น
const CHANGE_FIELDS = {
  // ห้อง / ใบจอง
  room_number: { label: "เลขห้อง", show: true },
  building: { label: "อาคาร", show: true },
  floor: { label: "ชั้น", show: true },
  stay_type: { label: "ประเภทการเข้าพัก", show: true, fmt: getStayTypeLabel },
  room_type_id: { label: "ประเภทห้อง" },
  price: { label: "ราคา", show: true, fmt: money },
  size_sqm: { label: "ขนาดห้อง", show: true },
  status: { label: "สถานะ", show: true },
  appointment_at: { label: "วันนัด", show: true, fmt: formatActivityTime },
  note: { label: "หมายเหตุ" },
  // สาขา
  name: { label: "ชื่อสาขา", show: true },
  tagline: { label: "คำโปรย" },
  address: { label: "ที่อยู่" },
  phones: { label: "เบอร์โทร" },
  line_id: { label: "Line", show: true },
  email: { label: "อีเมล", show: true },
  latitude: { label: "พิกัด" },
  longitude: { label: "พิกัด" },
  map_url: { label: "ลิงก์แผนที่" },
  building_count: { label: "จำนวนตึก", show: true },
  floor_count: { label: "ชั้น/ตึก", show: true },
  daily_price_from: { label: "รายวันเริ่มต้น", show: true, fmt: money },
  monthly_price_min: { label: "รายเดือนต่ำสุด", show: true, fmt: money },
  monthly_price_max: { label: "รายเดือนสูงสุด", show: true, fmt: money },
  deposit: { label: "เงินประกัน", show: true, fmt: money },
  advance_payment: { label: "ค่าล่วงหน้า", show: true, fmt: money },
  contract_fee: { label: "ค่าทำสัญญา", show: true, fmt: money },
  water_rate: { label: "ค่าน้ำ", show: true },
  electric_rate: { label: "ค่าไฟ", show: true },
  amenity_ids: { label: "สิ่งอำนวยความสะดวก" },
  places: { label: "สถานที่ใกล้เคียง" },
  cover_image_url: { label: "รูปปก" },
  image_url: { label: "รูป" },
  description: { label: "รายละเอียด" },
  // บัญชีผู้ใช้
  name_prefix: { label: "คำนำหน้าชื่อ", show: true, fmt: namePrefixLabel },
  first_name: { label: "ชื่อ", show: true },
  last_name: { label: "นามสกุล", show: true },
  phone: { label: "เบอร์โทร", show: true, fmt: formatPhone },
  avatar_url: { label: "รูปโปรไฟล์" },
  is_active: { label: "สถานะบัญชี", show: true, fmt: (v) => (v ? "เปิดใช้งาน" : "ปิดใช้งาน") },
};

function money(v) {
  return formatPrice(Number(v));
}

function changeValue(field, value, action) {
  if (value === null || value === undefined || value === "") return "-";
  if (field === "status") {
    return action.startsWith("booking.") ? getBookingStatus(value).label : getRoomStatusLabel(value);
  }
  const fmt = CHANGE_FIELDS[field]?.fmt;
  return fmt ? fmt(value) : String(value);
}

// "ราคา 3,400 → 3,500 · ชั้น 2 → 3 · รายละเอียด" — บรรทัดรองใต้ชื่อการกระทำในหน้า Activity Log
// branch_id ของ admin.update สรุปไว้ในบรรทัดหลักแล้ว (ย้ายจาก ... → ...) จึงข้าม
export function getActionChanges(activity) {
  const changes = activity?.detail?.changes;
  const parts = [];
  if (changes && typeof changes === "object") {
    const seen = new Set();
    for (const [field, meta] of Object.entries(CHANGE_FIELDS)) {
      const c = changes[field];
      if (!c || typeof c !== "object" || seen.has(meta.label)) continue;
      seen.add(meta.label); // latitude/longitude ใช้ป้าย "พิกัด" ร่วมกัน แสดงครั้งเดียว
      parts.push(
        meta.show
          ? `${meta.label} ${changeValue(field, c.from, activity.action)} → ${changeValue(field, c.to, activity.action)}`
          : meta.label
      );
    }
  }
  if (activity?.action === "booking.reject" && activity.detail?.reason) parts.push(`เหตุผล: ${activity.detail.reason}`);
  return parts.join(" · ");
}

// ประกอบข้อความหนึ่งบรรทัดตามรูปแบบใน prototype ภาพ 52: "Admin ประชาอุทิศ 45 อนุมัติการจอง"
// เพิ่มชื่อผู้ทำ (actor_name) ต่อจากบทบาท: "สมาชิก อรุณ ดีใจ ออกจากระบบ" — log ที่ไม่มีชื่อ (เช่น login ด้วยอีเมลที่ไม่มีในระบบ) ข้ามไป
// branch_name อาจไม่มี (เช่น superadmin ที่ไม่ได้ผูกกับสาขาไหน) — ข้ามไปเฉย ๆ ไม่ต้องเว้นช่องว่างค้าง
//
// หมายเหตุ: prototype มีคำว่า "รายวัน" ต่อท้ายด้วย แต่ ActivityLog ไม่มี field ประเภทการเข้าพักเลย
// (ดู Gap ใน docs/task/frontend/07-superadmin-dashboard.md) จึงไม่ใส่ ห้ามเดาหรือไปยิง API หาเพิ่มรายใบ
export function formatActivityText(activity, branchName) {
  return [
    getRoleLabel(activity.actor_role),
    activity.actor_name,
    activity.branch_name,
    formatActionWithDetail(activity, branchName),
  ]
    .filter(Boolean)
    .join(" ");
}

// "2026-03-12 13:34" ตามรูปแบบในภาพ 52 (ไม่ใช่ toLocaleString เพราะภาพใช้ ค.ศ. + 24 ชม. แบบนี้ตรง ๆ)
export function formatActivityTime(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";

  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
