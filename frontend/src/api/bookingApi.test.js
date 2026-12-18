import { slipPath } from "./bookingApi";

it("slipPath ดึง path ของช่องทางสลิปที่ตรวจสิทธิ์จาก slip_url เต็ม", () => {
  expect(slipPath("http://localhost:8080/api/v1/bookings/bk-1/payments/pm-2/slip")).toBe(
    "/bookings/bk-1/payments/pm-2/slip"
  );
  expect(slipPath("https://api.example.com/api/v1/bookings/bk-1/payments/pm-2/slip?x=1")).toBe(
    "/bookings/bk-1/payments/pm-2/slip"
  );
});

it("slip_url แบบเดิม (/uploads/slips) หรือว่าง → null", () => {
  expect(slipPath("http://localhost:8080/uploads/slips/abc.jpg")).toBeNull();
  expect(slipPath("")).toBeNull();
  expect(slipPath(null)).toBeNull();
});
