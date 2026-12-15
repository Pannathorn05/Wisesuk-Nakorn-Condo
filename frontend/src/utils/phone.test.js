import { sanitizePhone, isValidPhone, formatPhone } from "./phone";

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

test("formatPhone: จัดรูปแบบเหมือนกันทุกหน้า ไม่ว่าเก็บแบบไหน", () => {
  expect(formatPhone("0800000001")).toBe("080-000-0001");
  expect(formatPhone("080-000-0001")).toBe("080-000-0001");
  expect(formatPhone("02-872-7800")).toBe("02-872-7800");
  expect(formatPhone("028727800")).toBe("02-872-7800");
  expect(formatPhone("+66 80 000 0001")).toBe("+66 80 000 0001"); // รูปแบบอื่นคืนค่าเดิม
  expect(formatPhone("")).toBe("");
  expect(formatPhone(null)).toBe("");
});
