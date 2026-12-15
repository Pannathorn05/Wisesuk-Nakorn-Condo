import { validateImageFile, IMAGE_MAX_BYTES } from "./imageUpload";

const file = (type, size) => ({ type, size });

test("รับ JPG / PNG / WEBP ไม่เกิน 5MB", () => {
  expect(validateImageFile(file("image/jpeg", 1000))).toBe("");
  expect(validateImageFile(file("image/png", IMAGE_MAX_BYTES))).toBe("");
  expect(validateImageFile(file("image/webp", 1))).toBe("");
});

test("ชนิดไฟล์ผิด / ใหญ่เกิน / ไม่มีไฟล์", () => {
  expect(validateImageFile(file("image/gif", 1000))).toMatch("JPG");
  expect(validateImageFile(file("application/pdf", 1000))).toMatch("JPG");
  expect(validateImageFile(file("image/png", IMAGE_MAX_BYTES + 1))).toMatch("5MB");
  expect(validateImageFile(null)).toBeTruthy();
});
