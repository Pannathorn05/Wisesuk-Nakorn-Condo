import { validatePasswordChange } from "../../../components/profile/profileValidation";

// ตัวช่วยของปุ่มรีเซ็ตรหัสผ่านผู้ดูแล (FE-111) — frontend/docs/01-user/004-staff-management/tasks/RESET-PASSWORD.md

// ตัดตัวที่สับสนง่ายเวลาบอกรหัสกันปากต่อปาก (0/O, 1/l/I)
const LETTERS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGITS = "23456789";
const ALL = LETTERS + DIGITS;
const LENGTH = 12;

function randomIndex(max) {
  const buf = new Uint32Array(1);
  window.crypto.getRandomValues(buf);
  return buf[0] % max;
}

// สุ่มรหัส 12 ตัว มีทั้งตัวอักษรและตัวเลขเสมอ (ผ่านกฎ backend: 8–72 byte + ตัวอักษร + ตัวเลข)
// ใช้ crypto.getRandomValues ไม่ใช้ Math.random เพราะเป็นรหัสผ่านจริง
export function generatePassword() {
  const chars = [LETTERS[randomIndex(LETTERS.length)], DIGITS[randomIndex(DIGITS.length)]];
  while (chars.length < LENGTH) chars.push(ALL[randomIndex(ALL.length)]);
  // สลับตำแหน่ง (Fisher–Yates) ไม่ให้ตัวอักษร/ตัวเลขที่บังคับอยู่หน้าเสมอ
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

// กฎเดียวกับหน้าเปลี่ยนรหัสผ่าน (ใช้ util ร่วม) แต่คีย์ตรงกับ backend ของ PUT /superadmin/staff/{id} = "password"
export function validateResetPassword({ password = "", confirm_password = "" }) {
  const { new_password, confirm_password: confirmError } = validatePasswordChange({
    new_password: password,
    confirm_password,
  });
  const errors = {};
  if (new_password) errors.password = new_password;
  if (confirmError) errors.confirm_password = confirmError;
  return errors;
}

// PUT /superadmin/staff/{id} เป็นการแก้ทั้งชุด → ต้องส่งค่าเดิมกลับไป
// - admin: ไม่ส่ง branch_id = ถูกปลดออกจากสาขา → ส่งของเดิมเสมอ (เดิมไม่มีสาขา = null)
// - superadmin: ห้ามส่ง branch_id
// - name_prefix / is_active ไม่ส่ง = backend คงค่าเดิม
export function resetPasswordBody(staff, password) {
  const body = {
    first_name: staff.first_name || "",
    last_name: staff.last_name || "",
    phone: staff.phone || "",
    password,
  };
  if (staff.role !== "superadmin") body.branch_id = staff.branch_id || null;
  return body;
}
