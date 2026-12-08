// คำนำหน้าชื่อ (backend migration 0012_name_prefix, AC-1/AC-18/AC-24/AC-29)
// backend เก็บเป็นรหัสภาษาอังกฤษ · '' = ยังไม่เลือก (บัญชีเดิม / Google / Facebook) แต่ส่ง '' ไปไม่ได้ (422)
export const NAME_PREFIX_OPTIONS = [
  { value: "mr", label: "นาย" },
  { value: "mrs", label: "นาง" },
  { value: "miss", label: "นางสาว" },
  { value: "unspecified", label: "ไม่ระบุ" },
];

export const NAME_PREFIX_ERROR = "กรุณาเลือกคำนำหน้าชื่อ";

// "mr" → "นาย" · ค่าว่าง/ไม่รู้จัก → ""
export function namePrefixLabel(value) {
  return NAME_PREFIX_OPTIONS.find((o) => o.value === value)?.label || "";
}

export function isValidNamePrefix(value) {
  return NAME_PREFIX_OPTIONS.some((o) => o.value === value);
}

// ตอนแก้ไข (PUT /me, PUT /superadmin/staff/:id) ไม่ส่ง = คงค่าเดิม → ใส่ field เฉพาะเมื่อเลือกค่าที่ถูกต้องแล้ว
export function namePrefixField(value) {
  return isValidNamePrefix(value) ? { name_prefix: value } : {};
}
