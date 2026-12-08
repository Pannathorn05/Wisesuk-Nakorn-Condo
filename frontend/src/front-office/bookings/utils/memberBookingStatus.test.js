import { getMemberBookingView, parsePage } from "./memberBookingStatus";

describe("getMemberBookingView", () => {
  const pending = { status: "pending_payment" };

  test("ใบที่ถูกปฏิเสธ → ปฏิเสธ + เหตุผล", () => {
    const v = getMemberBookingView(pending, {
      latest_payment: { status: "rejected", reject_reason: " ยอดไม่ตรง " },
    });
    expect(v.status).toEqual({ label: "ปฏิเสธ", tone: "danger" });
    expect(v.rejected).toBe(true);
    expect(v.reason).toBe("ยอดไม่ตรง");
  });

  test("รอชำระที่ยังไม่เคยแจ้ง / detail ยังโหลด / โหลดไม่สำเร็จ → รอชำระเงิน", () => {
    for (const detail of [{}, undefined, null, { latest_payment: { status: "submitted" } }]) {
      const v = getMemberBookingView(pending, detail);
      expect(v.status.label).toBe("รอชำระเงิน");
      expect(v.rejected).toBe(false);
    }
  });

  test("สถานะอื่นใช้ util กลาง ไม่สน detail", () => {
    expect(getMemberBookingView({ status: "approved" }, { latest_payment: { status: "rejected" } }).status.label).toBe("อนุมัติ");
    expect(getMemberBookingView({ status: "awaiting_review" }).status.tone).toBe("warning");
    expect(getMemberBookingView({ status: "cancelled" }).status.label).toBe("ยกเลิก");
    expect(getMemberBookingView({ status: "approved" }).note).toBe("");
  });
});

test("parsePage", () => {
  expect(parsePage("2")).toBe(2);
  expect(parsePage(null)).toBe(1);
  expect(parsePage("abc")).toBe(1);
  expect(parsePage("0")).toBe(1);
  expect(parsePage("1.5")).toBe(1);
  expect(parsePage("-3")).toBe(1);
});
