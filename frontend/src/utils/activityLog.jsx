import { getStayTypeLabel } from "./bookingFormat";
import { formatPrice } from "./formatPrice";
import { getRoomStatusLabel } from "./roomAdmin";

// แปลค่า ActivityAction (enum อังกฤษจาก backend) เป็นข้อความไทย — ใช้ทั้งกล่อง "กิจกรรมล่าสุด" และหน้า Activity Log
// ครบ 29 ค่าตาม enum (เติม room.add_image / room.delete_image เมื่อ 2026-10-01)
// ต้องครบทุกค่าใน enum ของ docs/openapi.yaml — ถ้า backend เพิ่มค่าใหม่ทีหลังจะตกไปที่ fallback
// (คืนค่า enum ดิบ) ดีกว่าโชว์ช่องว่าง แต่ควรกลับมาเติมตารางนี้ให้ครบเมื่อรู้ว่ามีค่าใหม่
const ACTION_LABELS = {
  "auth.register": "สมัครสมาชิก",
  "auth.login": "เข้าสู่ระบบ",
  "auth.oauth_register": "สมัครสมาชิกผ่านบัญชีภายนอก",
  "auth.oauth_login": "เข้าสู่ระบบผ่านบัญชีภายนอก",
  "auth.oauth_link": "เชื่อมบัญชีภายนอก",
  "user.update_profile": "แก้ไขข้อมูลส่วนตัว",
  "user.change_password": "เปลี่ยนรหัสผ่าน",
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

// รายละเอียดจาก ActivityLog.detail ที่ backend บันทึกไว้ต่อ action (ดู s.record ในแต่ละ module)
// log เก่าหรือ action ที่ backend ยังไม่ใส่ detail (เช่น room.delete, auth.login) → คืน "" แสดงแค่ชื่อ action
// key ที่ไม่ใช่ข้อความให้คนอ่าน (room_image_id, branch_id) จงใจไม่แสดง
const DETAIL_FORMATTERS = {
  "auth.oauth_register": (d) => d.provider,
  "auth.oauth_login": (d) => d.provider,
  "auth.oauth_link": (d) => d.provider,
  "booking.create": (d) => join(d.code, d.stay_type && `(${getStayTypeLabel(d.stay_type)})`),
  "booking.submit_payment": (d) => join(d.code, d.amount != null && `ยอด ${formatPrice(Number(d.amount))} บาท`),
  "booking.cancel": (d) => d.code,
  "booking.approve": (d) => d.code,
  "booking.reject": (d) => d.code,
  "booking.set_appointment": (d) => join(d.code, d.appointment_at && `วันที่ ${formatActivityTime(d.appointment_at)}`),
  "room.create": (d) => roomNo(d),
  "room.update": (d) => roomNo(d),
  "room.update_image": (d) => roomNo(d),
  "room.update_status": (d) => join(roomNo(d), d.status && `เป็น "${getRoomStatusLabel(d.status)}"`),
  "room.delete": (d) => roomNo(d),
  "branch.update": (d) => d.name,
  "branch.set_amenities": (d) => d.count != null && `(${d.count} รายการ)`,
  "branch.update_nearby": (d) => d.count != null && `(${d.count} แห่ง)`,
  "admin.create": (d) => d.email,
  "admin.update": (d) => typeof d.is_active === "boolean" && (d.is_active ? "(เปิดใช้งาน)" : "(ปิดใช้งาน)"),
};

function join(...parts) {
  return parts.filter(Boolean).join(" ");
}

function roomNo(d) {
  return d.room_number && `ห้อง ${d.room_number}`;
}

export function getActionDetail(activity) {
  const format = DETAIL_FORMATTERS[activity?.action];
  const detail = activity?.detail;
  if (!format || !detail || typeof detail !== "object") return "";
  return format(detail) || "";
}

// "เพิ่มห้องพัก ห้อง A-101" — ชื่อ action ตามด้วยรายละเอียด (ถ้ามี)
export function formatActionWithDetail(activity) {
  return join(getActionLabel(activity.action), getActionDetail(activity));
}

// ประกอบข้อความหนึ่งบรรทัดตามรูปแบบใน prototype ภาพ 52: "Admin ประชาอุทิศ 45 อนุมัติการจอง"
// branch_name อาจไม่มี (เช่น superadmin ที่ไม่ได้ผูกกับสาขาไหน) — ข้ามไปเฉย ๆ ไม่ต้องเว้นช่องว่างค้าง
//
// หมายเหตุ: prototype มีคำว่า "รายวัน" ต่อท้ายด้วย แต่ ActivityLog ไม่มี field ประเภทการเข้าพักเลย
// (ดู Gap ใน docs/task/frontend/07-superadmin-dashboard.md) จึงไม่ใส่ ห้ามเดาหรือไปยิง API หาเพิ่มรายใบ
export function formatActivityText(activity) {
  return [getRoleLabel(activity.actor_role), activity.branch_name, formatActionWithDetail(activity)]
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
