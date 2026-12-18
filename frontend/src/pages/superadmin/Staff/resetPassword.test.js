import { webcrypto } from "crypto";
import { generatePassword, resetPasswordBody, validateResetPassword } from "./resetPassword";

beforeAll(() => {
  if (!window.crypto?.getRandomValues) Object.defineProperty(window, "crypto", { value: webcrypto });
});

test("สุ่มรหัส 12 ตัว ผ่านกฎรหัสผ่านทุกครั้ง และไม่ซ้ำกัน", () => {
  const seen = new Set();
  for (let i = 0; i < 50; i += 1) {
    const pw = generatePassword();
    expect(pw).toHaveLength(12);
    expect(validateResetPassword({ password: pw, confirm_password: pw })).toEqual({});
    seen.add(pw);
  }
  expect(seen.size).toBe(50);
});

test("ตรวจกฎเดียวกับหน้าเปลี่ยนรหัสผ่าน คีย์ตรงกับ backend", () => {
  expect(validateResetPassword({ password: "", confirm_password: "" })).toEqual({
    password: "กรุณากรอกรหัสผ่านใหม่",
    confirm_password: "กรุณายืนยันรหัสผ่านใหม่",
  });
  expect(validateResetPassword({ password: "abcdefgh", confirm_password: "abcdefgh" })).toEqual({
    password: "รหัสผ่านต้องมีทั้งตัวอักษรและตัวเลข",
  });
  expect(validateResetPassword({ password: "abcd1234", confirm_password: "abcd12345" })).toEqual({
    confirm_password: "รหัสผ่านยืนยันไม่ตรงกัน",
  });
});

test("body ของ admin ส่ง branch_id เดิม · ไม่มีสาขาส่ง null · ไม่ส่ง name_prefix / is_active", () => {
  const admin = {
    role: "admin",
    first_name: "ประชา",
    last_name: "ใจดี",
    phone: "",
    branch_id: "br-1",
    name_prefix: "mr",
    is_active: true,
  };
  expect(resetPasswordBody(admin, "abcd1234")).toEqual({
    first_name: "ประชา",
    last_name: "ใจดี",
    phone: "",
    password: "abcd1234",
    branch_id: "br-1",
  });
  expect(resetPasswordBody({ ...admin, branch_id: undefined }, "abcd1234").branch_id).toBeNull();
});

test("body ของ superadmin ไม่มี branch_id", () => {
  const body = resetPasswordBody(
    { role: "superadmin", first_name: "สมชาย", last_name: "วิเศษสุข", phone: "02-872-7800", branch_id: "x" },
    "abcd1234"
  );
  expect(body).toEqual({ first_name: "สมชาย", last_name: "วิเศษสุข", phone: "02-872-7800", password: "abcd1234" });
});
