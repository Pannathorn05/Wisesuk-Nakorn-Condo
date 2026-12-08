import { isValidNamePrefix, namePrefixField } from "./namePrefix";
import { validateRegister } from "./authValidation";
import { normalizeProfile, isProfileChanged } from "../front-office/profile/utils/profileValidation";

const register = {
  name_prefix: "miss",
  first_name: "เพราะใจ",
  last_name: "ใจดี",
  phone: "0800000000",
  email: "a@b.co",
  password: "password1",
  confirm_password: "password1",
};

test("รับเฉพาะ 4 ค่าที่ backend รู้จัก", () => {
  ["mr", "mrs", "miss", "unspecified"].forEach((v) => expect(isValidNamePrefix(v)).toBe(true));
  ["", "นาย", "MR", undefined].forEach((v) => expect(isValidNamePrefix(v)).toBe(false));
});

test("ตอนแก้ไข ค่าว่างไม่ส่ง name_prefix (backend คงค่าเดิม)", () => {
  expect(namePrefixField("")).toEqual({});
  expect(namePrefixField("mr")).toEqual({ name_prefix: "mr" });
});

test("สมัครสมาชิกบังคับเลือกคำนำหน้าชื่อ", () => {
  expect(validateRegister(register)).toEqual({});
  expect(validateRegister({ ...register, name_prefix: "" }).name_prefix).toBeTruthy();
});

test("โปรไฟล์: ยังไม่เลือกไม่ส่ง · เปลี่ยนคำนำหน้าถือว่าแก้ไข", () => {
  expect(normalizeProfile({ name_prefix: "", first_name: "A", last_name: "B", phone: "" })).not.toHaveProperty("name_prefix");
  const user = { name_prefix: "", first_name: "A", last_name: "B", phone: "" };
  expect(isProfileChanged(user, { name_prefix: "", first_name: "A", last_name: "B", phone: "" })).toBe(false);
  expect(isProfileChanged(user, { name_prefix: "mr", first_name: "A", last_name: "B", phone: "" })).toBe(true);
});
