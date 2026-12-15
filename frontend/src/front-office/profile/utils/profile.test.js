import { validateProfile, isProfileChanged, validatePasswordChange, profileChanges } from "../../../components/profile/profileValidation";
import { formatMemberSince, formatBookingCount } from "../../shared/utils/profileFormat";
import { avatarInitial } from "../../../utils/userDisplay";

describe("validateProfile", () => {
  test("ผ่านเมื่อครบและเบอร์ถูกรูป", () => {
    expect(validateProfile({ first_name: "เพราะใจ", last_name: "ใจดี", phone: "0800000000" })).toEqual({});
  });
  test("ช่องว่าง (รวมช่องที่มีแต่ space) ไม่ผ่าน", () => {
    expect(validateProfile({ first_name: "  ", last_name: "", phone: "" })).toEqual({
      first_name: "กรุณากรอกชื่อ",
      last_name: "กรุณากรอกนามสกุล",
      phone: "กรุณากรอกเบอร์โทรศัพท์",
    });
  });
  test("เบอร์ผิดรูป / สั้นเกิน", () => {
    expect(validateProfile({ first_name: "a", last_name: "b", phone: "abc" }).phone).toBeTruthy();
    expect(validateProfile({ first_name: "a", last_name: "b", phone: "1234567" }).phone).toBeTruthy();
    expect(validateProfile({ first_name: "a", last_name: "b", phone: "080-000-0000" }).phone).toBeTruthy(); // ต้องเป็นตัวเลขล้วน
    expect(validateProfile({ first_name: "a", last_name: "b", phone: "08000000001" }).phone).toBeTruthy(); // เกิน 10 หลัก
    expect(validateProfile({ first_name: "a", last_name: "b", phone: "0971509194" }).phone).toBeUndefined();
  });
  test("ชื่อยาวเกิน 100", () => {
    expect(validateProfile({ first_name: "ก".repeat(101), last_name: "b", phone: "0800000000" }).first_name).toBeTruthy();
  });
});

test("isProfileChanged เทียบหลัง trim", () => {
  const user = { first_name: "A", last_name: "B", phone: "" };
  expect(isProfileChanged(user, { first_name: " A ", last_name: "B", phone: "" })).toBe(false);
  expect(isProfileChanged(user, { first_name: "A", last_name: "B", phone: "0800000000" })).toBe(true);
});

describe("validatePasswordChange", () => {
  const ok = { current_password: "oldpass1", new_password: "newpass12", confirm_password: "newpass12" };
  test("ผ่าน", () => expect(validatePasswordChange(ok)).toEqual({}));
  test("ไม่บังคับรหัสเดิม (บัญชี OAuth)", () =>
    expect(validatePasswordChange({ ...ok, current_password: "" })).toEqual({}));
  test("สั้นเกิน / ไม่มีตัวเลข / ไม่มีตัวอักษร", () => {
    expect(validatePasswordChange({ ...ok, new_password: "a1", confirm_password: "a1" }).new_password).toMatch("8-72");
    expect(validatePasswordChange({ ...ok, new_password: "abcdefgh", confirm_password: "abcdefgh" }).new_password).toMatch("ตัวเลข");
    expect(validatePasswordChange({ ...ok, new_password: "12345678", confirm_password: "12345678" }).new_password).toMatch("ตัวอักษร");
  });
  test("ซ้ำรหัสเดิม", () =>
    expect(validatePasswordChange({ ...ok, current_password: "newpass12" }).new_password).toMatch("ไม่ซ้ำ"));
  test("ยืนยันไม่ตรง", () =>
    expect(validatePasswordChange({ ...ok, confirm_password: "x" }).confirm_password).toBe("รหัสผ่านยืนยันไม่ตรงกัน"));
});

describe("profileFormat", () => {
  test("formatMemberSince", () => {
    expect(formatMemberSince("2026-01-15T10:00:00+07:00")).toBe("มกราคม 2026");
    expect(formatMemberSince("")).toBe("-");
    expect(formatMemberSince("nope")).toBe("-");
  });
  test("avatarInitial", () => {
    expect(avatarInitial({ first_name: "wise" })).toBe("W");
    expect(avatarInitial({ first_name: "", email: "jaidee@x.com" })).toBe("J");
    expect(avatarInitial(null)).toBe("?");
  });
  test("formatBookingCount", () => {
    expect(formatBookingCount(0)).toBe("0 รายการ");
    expect(formatBookingCount(12)).toBe("12 รายการ");
    expect(formatBookingCount(null)).toBe("-");
  });
});

test("validateProfile: phoneLocked (superadmin) ไม่ตรวจกฎ 10 หลัก", () => {
  const values = { first_name: "สมชาย", last_name: "วิเศษสุข", phone: "02-872-7800" };
  expect(validateProfile(values).phone).toBeTruthy();
  expect(validateProfile(values, { phoneLocked: true })).toEqual({});
});

test("profileChanges: เฉพาะช่องที่เปลี่ยน แสดงผลแบบเดียวกับหน้าอื่น", () => {
  const user = { name_prefix: "", first_name: "อรุณ", last_name: "ดีใจ", phone: "080-000-0001" };
  // ต่างแค่ช่องว่าง/ขีด = ไม่เปลี่ยน
  expect(profileChanges(user, { name_prefix: "", first_name: " อรุณ ", last_name: "ดีใจ", phone: "0800000001" })).toEqual([]);
  expect(isProfileChanged(user, { name_prefix: "", first_name: "อรุณ", last_name: "ดีใจ", phone: "0800000001" })).toBe(false);
  const changes = profileChanges(user, { name_prefix: "mr", first_name: "อรุณ", last_name: "ใจดี", phone: "080-000-0001" });
  expect(changes.map((c) => c.key)).toEqual(["name_prefix", "last_name"]);
  expect(changes[0].from).toBe("-");
  expect(changes[1]).toMatchObject({ from: "ดีใจ", to: "ใจดี" });
});
