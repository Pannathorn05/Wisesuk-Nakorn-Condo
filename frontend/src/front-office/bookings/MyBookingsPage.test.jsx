import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MyBookingsPage } from "./MyBookingsPage";
import { listMyBookings, getBooking } from "../../api/bookingApi";
import { getRoom } from "../../api/roomApi";
import { getMe } from "../../api/meApi";

jest.mock("../../api/bookingApi");
jest.mock("../../api/roomApi");
jest.mock("../../api/meApi");

const base = {
  branch_name: "วิเศษสุขนครคอนโด ประชาอุทิศ 45",
  guest_first_name: "อรุณ",
  guest_last_name: "ดีใจ",
  guest_phone: "0800000000",
  emergency_phone: "",
  emergency_relation: "",
  total_amount: 500,
  created_at: "2026-02-12T03:00:00Z",
};
const monthly = { ...base, id: "bkg-001", code: "PT-001", status: "approved", stay_type: "monthly", room_id: "rm-001", room_number: "12", move_in_date: "2026-03-01T00:00:00Z", appointment_at: "2026-02-25T03:00:00Z" };
const rejected = { ...base, id: "bkg-002", code: "PT-002", status: "pending_payment", stay_type: "daily", room_id: "rm-002", room_number: "201", check_in_date: "2026-02-09T00:00:00Z", check_out_date: "2026-02-10T00:00:00Z", nights: 1 };
const waiting = { ...rejected, id: "bkg-003", code: "PT-003" };

function renderPage(path = "/bookings") {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MyBookingsPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  getMe.mockResolvedValue({ data: { id: "usr-005", first_name: "อรุณ", last_name: "ดีใจ", email: "member.1@wisetsuk.com", created_at: "2026-12-01T00:00:00Z" } });
});

test("success: การ์ดครบ + ปฏิเสธพร้อมเหตุผล + อาคาร/ชั้น + จำนวนการจอง", async () => {
  listMyBookings.mockResolvedValue({ data: [monthly, rejected, waiting], meta: { page: 1, page_size: 10, total_items: 3, total_pages: 1 } });
  getBooking.mockImplementation((id) =>
    Promise.resolve({ data: id === "bkg-002" ? { ...rejected, latest_payment: { status: "rejected", reject_reason: "ยอดไม่ตรง" } } : { ...waiting } })
  );
  getRoom.mockResolvedValue({ data: { building: "1", floor: 3 } });

  renderPage();

  expect(await screen.findByText("PT-001")).toBeInTheDocument();
  expect(await screen.findByText("ปฏิเสธ")).toBeInTheDocument();
  expect(screen.getByText("เหตุผล: ยอดไม่ตรง")).toBeInTheDocument();
  expect(screen.getByText("รอชำระเงิน")).toBeInTheDocument();
  expect(screen.getByText("อนุมัติ")).toBeInTheDocument();
  expect(await screen.findByText("3 รายการ")).toBeInTheDocument();
  expect(await screen.findByText("3")).toBeInTheDocument(); // ชั้น
  // ยิง detail เฉพาะใบ pending_payment · ยิงห้องเฉพาะใบรายเดือน
  expect(getBooking).toHaveBeenCalledTimes(2);
  expect(getRoom).toHaveBeenCalledTimes(1);
  expect(getRoom).toHaveBeenCalledWith("rm-001");
  expect(screen.queryByText("ดูสลิป")).not.toBeInTheDocument();
});

test("empty: ข้อความ + ปุ่มค้นหาห้องพัก", async () => {
  listMyBookings.mockResolvedValue({ data: [], meta: { page: 1, page_size: 10, total_items: 0, total_pages: 0 } });
  renderPage();
  expect(await screen.findByText("คุณยังไม่มีประวัติการจอง")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "ค้นหาห้องพัก" })).toHaveAttribute("href", "/rooms");
  expect(await screen.findByText("0 รายการ")).toBeInTheDocument();
});

test("error: ข้อความ + ลองใหม่ · detail/ห้องพังแล้วการ์ดยังแสดง", async () => {
  listMyBookings.mockRejectedValueOnce(Object.assign(new Error("ระบบขัดข้อง"), { code: "internal" }));
  renderPage();
  expect(await screen.findByText("ระบบขัดข้อง")).toBeInTheDocument();

  listMyBookings.mockResolvedValue({ data: [monthly, rejected], meta: { page: 1, page_size: 10, total_items: 2, total_pages: 1 } });
  getBooking.mockRejectedValue(new Error("x"));
  getRoom.mockRejectedValue(new Error("x"));
  fireEvent.click(screen.getByRole("button", { name: "ลองใหม่" }));
  expect(await screen.findByText("PT-002")).toBeInTheDocument();
  await waitFor(() => expect(getBooking).toHaveBeenCalled());
  expect(screen.getByText("รอชำระเงิน")).toBeInTheDocument();
});

test("?page=abc ส่ง page=1", async () => {
  listMyBookings.mockResolvedValue({ data: [], meta: { page: 1, page_size: 10, total_items: 0, total_pages: 0 } });
  renderPage("/bookings?page=abc");
  await screen.findByText("คุณยังไม่มีประวัติการจอง");
  expect(listMyBookings).toHaveBeenCalledWith({ page: 1, page_size: 10 }, expect.anything());
});
