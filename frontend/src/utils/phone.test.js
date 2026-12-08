import { sanitizePhone, isValidPhone } from "./phone";

test("sanitizePhone: เหลือแต่ตัวเลข ไม่เกิน 10 หลัก", () => {
  expect(sanitizePhone("080-000-0000")).toBe("0800000000");
  expect(sanitizePhone("08000000001234")).toBe("0800000000");
  expect(sanitizePhone("+66 (80) abc")).toBe("6680");
  expect(sanitizePhone(undefined)).toBe("");
});

test("isValidPhone: ต้อง 10 หลักพอดี", () => {
  expect(isValidPhone("0971509194")).toBe(true);
  expect(isValidPhone("097150919")).toBe(false);
  expect(isValidPhone("09715091945")).toBe(false);
  expect(isValidPhone("097-150-9194")).toBe(false);
});
