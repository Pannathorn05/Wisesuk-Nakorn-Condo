import {
  nightsBetween,
  validateBooking,
  buildBookingPayload,
  buildSummary,
  bookingSummary,
  emptyBookingValues,
} from "./bookingForm";
import { validatePayment, validateSlip, buildTransferredAt, initialPaymentValues, mapPaymentFieldErrors } from "./paymentForm";
import { getPaymentAccount } from "../../../config/paymentAccount";

const TODAY = "2026-12-08";
const guest = { ...emptyBookingValues(), guest_first_name: "อรุณ", guest_last_name: "ดีใจ", guest_phone: "080-000-0000" };

test("nightsBetween", () => {
  expect(nightsBetween("2026-12-08", "2026-12-10")).toBe(2);
  expect(nightsBetween("2026-12-31", "2027-01-01")).toBe(1);
  expect(nightsBetween("2026-12-10", "2026-12-08")).toBe(0);
  expect(nightsBetween("", "2026-12-08")).toBe(0);
});

describe("validateBooking", () => {
  test("รายวันครบ", () => {
    expect(validateBooking({ ...guest, check_in_date: TODAY, check_out_date: "2026-12-09" }, "daily", TODAY)).toEqual({});
  });
  test("รายวัน: วันออกไม่หลังวันเข้า / วันในอดีต / ไม่เลือก", () => {
    expect(validateBooking({ ...guest, check_in_date: TODAY, check_out_date: TODAY }, "daily", TODAY).check_out_date).toBeTruthy();
    expect(validateBooking({ ...guest, check_in_date: "2026-12-01", check_out_date: "2026-12-09" }, "daily", TODAY).check_in_date).toBeTruthy();
    const e = validateBooking(guest, "daily", TODAY);
    expect(e.check_in_date && e.check_out_date).toBeTruthy();
  });
  test("รายเดือน: บังคับวันเข้าอยู่ วันทำสัญญาไม่บังคับ", () => {
    expect(validateBooking(guest, "monthly", TODAY).move_in_date).toBeTruthy();
    expect(validateBooking({ ...guest, move_in_date: TODAY }, "monthly", TODAY)).toEqual({});
    expect(validateBooking({ ...guest, move_in_date: TODAY, contract_date: "2026-01-01" }, "monthly", TODAY).contract_date).toBeTruthy();
  });
  test("ผู้เข้าพัก + เบอร์ฉุกเฉินต้องมาคู่ความสัมพันธ์", () => {
    const e = validateBooking({ ...emptyBookingValues(), guest_phone: "abc", emergency_phone: "0811111111", move_in_date: TODAY }, "monthly", TODAY);
    expect(Object.keys(e).sort()).toEqual(["emergency_relation", "guest_first_name", "guest_last_name", "guest_phone"]);
    expect(validateBooking({ ...guest, move_in_date: TODAY, emergency_phone: "12" }, "monthly", TODAY).emergency_phone).toBeTruthy();
  });
});

test("buildBookingPayload ส่งเฉพาะวันที่ของประเภทนั้น + ไม่ส่งความสัมพันธ์ถ้าไม่มีเบอร์ฉุกเฉิน", () => {
  const v = { ...guest, check_in_date: TODAY, check_out_date: "2026-12-09", move_in_date: "x", emergency_relation: "บิดา" };
  const daily = buildBookingPayload({ id: "rm-001", stay_type: "daily" }, v);
  expect(daily).toMatchObject({ room_id: "rm-001", stay_type: "daily", check_in_date: TODAY, emergency_relation: "" });
  expect(daily.move_in_date).toBeUndefined();
  const monthly = buildBookingPayload({ id: "rm-004", stay_type: "monthly" }, { ...v, move_in_date: TODAY });
  expect(monthly.check_in_date).toBeUndefined();
  expect(monthly.move_in_date).toBe(TODAY);
});

test("buildSummary / bookingSummary", () => {
  const daily = buildSummary({ stay_type: "daily", price: 500 }, { check_in_date: TODAY, check_out_date: "2026-12-11" });
  expect(daily).toEqual({ lines: [{ label: "ห้องพัก 1 ห้อง x 3 คืน", amount: 1500 }], total: 1500 });
  expect(buildSummary({ stay_type: "daily", price: 500 }, emptyBookingValues()).total).toBeNull();
  expect(buildSummary({ stay_type: "monthly" }, {}, 500).total).toBe(500);
  expect(buildSummary({ stay_type: "monthly" }, {}, undefined).total).toBeNull();
  expect(bookingSummary({ stay_type: "daily", nights: 2, total_amount: 1000 }).lines[0].label).toBe("ห้องพัก 1 ห้อง x 2 คืน");
});

describe("payment", () => {
  const now = new Date(2026, 11, 8, 14, 30);
  const slip = { type: "image/png", size: 1000 };
  const ok = { date: "2026-12-08", time: "14:00", amount: "500", slip };

  test("ผ่าน", () => expect(validatePayment(ok, now)).toEqual({}));
  test("อนาคตเกิน 5 นาที", () => {
    expect(validatePayment({ ...ok, time: "14:34" }, now)).toEqual({});
    expect(validatePayment({ ...ok, time: "14:40" }, now).time).toBeTruthy();
    expect(validatePayment({ ...ok, date: "2026-12-09" }, now).time).toBeTruthy();
  });
  test("จำนวนเงิน", () => {
    expect(validatePayment({ ...ok, amount: "0" }, now).amount).toBeTruthy();
    expect(validatePayment({ ...ok, amount: "abc" }, now).amount).toBeTruthy();
    expect(validatePayment({ ...ok, amount: "1.234" }, now).amount).toBeTruthy();
    expect(validatePayment({ ...ok, amount: "1,500.50" }, now)).toEqual({});
  });
  test("สลิป", () => {
    expect(validateSlip(null)).toBeTruthy();
    expect(validateSlip({ type: "application/pdf", size: 10 })).toMatch("JPG");
    expect(validateSlip({ type: "image/webp", size: 6 * 1024 * 1024 })).toMatch("5MB");
    expect(validateSlip({ type: "image/webp", size: 10 })).toBe("");
  });
  test("helpers", () => {
    expect(buildTransferredAt(ok)).toBe("2026-12-08 14:00");
    expect(initialPaymentValues(500, now)).toEqual({ date: "2026-12-08", time: "14:30", amount: "500", slip: null });
    expect(mapPaymentFieldErrors({ transferred_at: "x", amount: "y" })).toEqual({ date: "x", amount: "y" });
  });
});

test("getPaymentAccount: ตั้งไม่ครบ = null", () => {
  expect(getPaymentAccount({})).toBeNull();
  expect(getPaymentAccount({ REACT_APP_BANK_NAME: "กสิกรไทย", REACT_APP_BANK_ACCOUNT_NO: "1" })).toBeNull();
  expect(getPaymentAccount({ REACT_APP_BANK_NAME: " ก ", REACT_APP_BANK_ACCOUNT_NO: "1", REACT_APP_BANK_ACCOUNT_NAME: "บจก." })).toEqual({ bank: "ก", number: "1", name: "บจก." });
});
