import { isValidPhone, PHONE_ERROR } from "../../utils/phone";
import { namePrefixField, namePrefixLabel } from "../../utils/namePrefix";
import { formatPhone } from "../../utils/phone";

// กฎ validate ของหน้าข้อมูลส่วนตัว mirror backend (docs/openapi.yaml UpdateProfileRequest / ChangePasswordRequest
// + backend/internal/validate) — เช็คก่อนยิงเพื่อลด round-trip · backend ยังเป็นคนตัดสินสุดท้าย (422 fields ต้องแสดงได้เสมอ)
// คีย์ของ errors ตรงกับชื่อ field ของ backend เพื่อ merge กับ error.fields ได้ตรง ๆ
const NAME_MAX = 100;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

// backend นับความยาวรหัสผ่านเป็น byte (Go len — เพดาน 72 byte ของ bcrypt) อักษรไทย 1 ตัว = 3 byte
function utf8Length(str) {
  let n = 0;
  for (const ch of str) {
    const cp = ch.codePointAt(0);
    n += cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
  }
  return n;
}

// name_prefix: '' = ยังไม่เลือก (บัญชีเดิม / Google / Facebook) → ไม่ส่ง backend จะคงค่าเดิม (ส่ง '' ไปจะได้ 422)
export function normalizeProfile({ name_prefix = "", first_name = "", last_name = "", phone = "" }) {
  return {
    ...namePrefixField(name_prefix),
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    phone: phone.trim(),
  };
}

// phoneLocked: เบอร์แก้ไม่ได้ (เบอร์บริษัทของ superadmin) → ไม่ตรวจกฎ 10 หลัก ส่งค่าเดิมกลับไปตามที่ PUT /me บังคับ
export function validateProfile(values, { phoneLocked = false } = {}) {
  const { first_name, last_name, phone } = normalizeProfile(values);
  const errors = {};
  if (!first_name) errors.first_name = "กรุณากรอกชื่อ";
  else if ([...first_name].length > NAME_MAX) errors.first_name = `ชื่อต้องไม่เกิน ${NAME_MAX} ตัวอักษร`;
  if (!last_name) errors.last_name = "กรุณากรอกนามสกุล";
  else if ([...last_name].length > NAME_MAX) errors.last_name = `นามสกุลต้องไม่เกิน ${NAME_MAX} ตัวอักษร`;
  if (phoneLocked) return errors;
  if (!phone) errors.phone = "กรุณากรอกเบอร์โทรศัพท์";
  else if (!isValidPhone(phone)) errors.phone = PHONE_ERROR;
  return errors;
}

// เบอร์เดียวกันแต่ต่างแค่ขีด/ช่องว่าง (080-000-0001 กับ 0800000001) = ไม่เปลี่ยน — ผู้ใช้ตัดสิน 2026-12-15 ว่าเก็บแบบไหนก็ได้
function samePhone(a = "", b = "") {
  return a.replace(/\D/g, "") === b.replace(/\D/g, "");
}

// มีค่าที่เปลี่ยนจากของเดิมจริงไหม (เทียบหลัง trim) — ไม่เปลี่ยนก็ไม่ต้องยิง PUT
export function isProfileChanged(user, values) {
  const a = normalizeProfile({
    name_prefix: user?.name_prefix || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
  });
  const b = normalizeProfile(values);
  return (
    (a.name_prefix || "") !== (b.name_prefix || "") ||
    a.first_name !== b.first_name ||
    a.last_name !== b.last_name ||
    !samePhone(a.phone, b.phone)
  );
}

// รายการที่เปลี่ยนสำหรับหน้าต่างยืนยันก่อนบันทึก (FE-106): [{ key, label, from, to }] เฉพาะช่องที่ค่าต่างจากเดิม
// แสดงผลแบบเดียวกับหน้าอื่น: คำนำหน้าเป็นคำไทย · เบอร์ 080-000-0001 · ค่าว่าง "-"
const CHANGE_LABELS = [
  ["name_prefix", "คำนำหน้าชื่อ", namePrefixLabel],
  ["first_name", "ชื่อ"],
  ["last_name", "นามสกุล"],
  ["phone", "เบอร์โทรศัพท์", formatPhone],
];

export function profileChanges(user, values) {
  const before = normalizeProfile({
    name_prefix: user?.name_prefix || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: user?.phone || "",
  });
  const after = normalizeProfile(values);
  const show = (fmt, v) => (v ? (fmt ? fmt(v) : v) || v : "-");
  const changed = ([key]) =>
    key === "phone" ? !samePhone(before.phone, after.phone) : (before[key] || "") !== (after[key] || "");
  return CHANGE_LABELS.filter(changed).map(([key, label, fmt]) => ({
    key,
    label,
    from: show(fmt, before[key]),
    to: show(fmt, after[key]),
  }));
}

// ไม่บังคับ current_password ฝั่ง client: บัญชี OAuth ที่ยังไม่มีรหัสผ่านไม่ต้องกรอก และ User ไม่มี field บอก (Gap 3)
export function validatePasswordChange({ current_password = "", new_password = "", confirm_password = "" }) {
  const errors = {};
  if (!new_password) errors.new_password = "กรุณากรอกรหัสผ่านใหม่";
  else if (utf8Length(new_password) < PASSWORD_MIN || utf8Length(new_password) > PASSWORD_MAX)
    errors.new_password = `รหัสผ่านต้องมีความยาว ${PASSWORD_MIN}-${PASSWORD_MAX} ตัวอักษร`;
  else if (!/\p{L}/u.test(new_password) || !/\p{N}/u.test(new_password))
    errors.new_password = "รหัสผ่านต้องมีทั้งตัวอักษรและตัวเลข";
  else if (current_password && current_password === new_password)
    errors.new_password = "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม";
  if (!confirm_password) errors.confirm_password = "กรุณายืนยันรหัสผ่านใหม่";
  else if (confirm_password !== new_password) errors.confirm_password = "รหัสผ่านยืนยันไม่ตรงกัน";
  return errors;
}
