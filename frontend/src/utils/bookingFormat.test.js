import {
  getBookingStatus,
  getStayTypeLabel,
  formatBookingDate,
  formatBookingAmount,
  formatBookingDateTime,
  toBangkokInputValue,
  bangkokInputToRfc3339,
  getPaymentStatusLabel,
} from "./bookingFormat";

test("แปลสถานะครบทั้ง 4 ค่าใน BookingStatus และไม่มีค่าไหนเป็น 'ปฏิเสธ'", () => {
  const statuses = ["pending_payment", "awaiting_review", "approved", "cancelled"];
  const labels = statuses.map((s) => getBookingStatus(s).label);
  expect(labels).toEqual(["รอชำระเงิน", "รอตรวจสอบ", "อนุมัติ", "ยกเลิก"]);
  expect(labels).not.toContain("ปฏิเสธ");
});

test("สถานะที่ไม่รู้จักแสดงค่าดิบ", () => {
  expect(getBookingStatus("something_new")).toEqual({ label: "something_new", tone: "neutral" });
});

test("ประเภทการเข้าพัก", () => {
  expect(getStayTypeLabel("daily")).toBe("รายวัน");
  expect(getStayTypeLabel("monthly")).toBe("รายเดือน");
  expect(getStayTypeLabel(undefined)).toBe("-");
});

test("วันที่จองเป็น DD-MM-YYYY ตามเวลาไทย", () => {
  expect(formatBookingDate("2026-03-22T10:00:00+07:00")).toBe("22-03-2026");
  // 21 มี.ค. 20:00 UTC = 22 มี.ค. 03:00 เวลาไทย
  expect(formatBookingDate("2026-03-21T20:00:00Z")).toBe("22-03-2026");
  expect(formatBookingDate("")).toBe("-");
});

test("ราคามีสัญลักษณ์บาท และ 0 แสดงเป็น ฿0", () => {
  expect(formatBookingAmount(500)).toBe("฿500");
  expect(formatBookingAmount(12000)).toBe("฿12,000");
  expect(formatBookingAmount(0)).toBe("฿0");
  expect(formatBookingAmount(undefined)).toBe("-");
});

test("วันเวลาเป็นเวลาไทย", () => {
  expect(formatBookingDateTime("2026-03-22T07:05:00Z")).toBe("22-03-2026 14:05");
  expect(formatBookingDateTime(null)).toBe("-");
});

test("ช่อง datetime-local แปลงไป-กลับเป็นเวลาไทย", () => {
  expect(toBangkokInputValue("2026-10-01T03:00:00Z")).toBe("2026-10-01T10:00");
  expect(bangkokInputToRfc3339("2026-10-01T10:00")).toBe("2026-10-01T10:00:00+07:00");
  expect(bangkokInputToRfc3339("")).toBe("");
  expect(bangkokInputToRfc3339("2026-10-01")).toBe("");
});

test("สถานะการแจ้งชำระมี 'ปฏิเสธ' จริง", () => {
  expect(["submitted", "approved", "rejected"].map(getPaymentStatusLabel)).toEqual(["รอตรวจสอบ", "อนุมัติแล้ว", "ปฏิเสธ"]);
});
