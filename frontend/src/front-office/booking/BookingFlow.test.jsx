import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { BookRoomPage } from "./BookRoomPage";
import { PaymentPage } from "./PaymentPage";
import { getRoom } from "../../api/roomApi";
import { getBranch } from "../../api/branchApi";
import { createBooking, getBooking, submitPayment } from "../../api/bookingApi";
import { getMe } from "../../api/meApi";
import { ApiError } from "../../api/client";
import { toDateKey } from "../shared/utils/calendar";

jest.mock("../../api/roomApi");
jest.mock("../../api/branchApi");
jest.mock("../../api/bookingApi");
jest.mock("../../api/meApi");

const future = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toDateKey(d);
};

const dailyRoom = {
  id: "rm-001", branch_id: "brn-001", branch_name: "ประชาอุทิศ 45", room_number: "201", building: "1", floor: 2,
  stay_type: "daily", price: 500, water_rate: 17, electric_rate: 7, description: "ห้องติดลิฟต์", image_url: "", status: "available",
};
const monthlyRoom = { ...dailyRoom, id: "rm-004", stay_type: "monthly", price: 2900, room_number: "12", floor: 3 };

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/rooms/:roomId/book" element={<BookRoomPage />} />
        <Route path="/bookings/:bookingId/payment" element={<PaymentPage />} />
        <Route path="/bookings" element={<p>หน้าประวัติ</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  getMe.mockResolvedValue({ data: { first_name: "อรุณ", last_name: "ดีใจ", phone: "0800000000" } });
});

describe("BookRoomPage", () => {
  test("รายวัน: เติมชื่อ/วันที่ คำนวณยอด แล้วจองไปหน้าชำระเงิน", async () => {
    getRoom.mockResolvedValue({ data: dailyRoom });
    createBooking.mockResolvedValue({ data: { id: "bkg-010" } });
    getBooking.mockReturnValue(new Promise(() => {}));
    renderAt(`/rooms/rm-001/book?check_in=${future(1)}&check_out=${future(3)}`);

    expect(await screen.findByText("ห้องติดลิฟต์")).toBeInTheDocument();
    expect(screen.getByText("ห้องพัก 1 ห้อง x 2 คืน")).toBeInTheDocument();
    expect(screen.getByText("฿ 1,000", { selector: "strong" })).toBeInTheDocument();
    expect(await screen.findByDisplayValue("อรุณ")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "ชำระเงิน" }));
    await waitFor(() => expect(createBooking).toHaveBeenCalled());
    expect(createBooking.mock.calls[0][0]).toMatchObject({
      room_id: "rm-001", stay_type: "daily", check_in_date: future(1), check_out_date: future(3), guest_first_name: "อรุณ",
    });
    await waitFor(() => expect(getBooking).toHaveBeenCalledWith("bkg-010", expect.anything()));
  });

  test("ไม่เลือกวัน → error ใต้ช่อง ไม่ยิง API", async () => {
    getRoom.mockResolvedValue({ data: dailyRoom });
    renderAt("/rooms/rm-001/book");
    fireEvent.click(await screen.findByRole("button", { name: "ชำระเงิน" }));
    expect(await screen.findByText("กรุณาเลือกวันเข้าพัก")).toBeInTheDocument();
    expect(createBooking).not.toHaveBeenCalled();
  });

  test("409 ห้องไม่ว่าง → ข้อความ backend + ลิงก์กลับค้นหา", async () => {
    getRoom.mockResolvedValue({ data: monthlyRoom });
    getBranch.mockResolvedValue({ data: { contract_fee: 500 } });
    createBooking.mockRejectedValue(new ApiError({ code: "room_unavailable", message: "ขออภัย ห้องนี้ถูกจองไปแล้ว", status: 409 }));
    renderAt(`/rooms/rm-004/book?move_in_date=${future(5)}`);

    expect(await screen.findByText("ค่ามัดจำยืนยันการทำสัญญา")).toBeInTheDocument();
    expect(await screen.findByText("฿ 500", { selector: "strong" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "ชำระเงิน" }));
    expect(await screen.findByText(/ขออภัย ห้องนี้ถูกจองไปแล้ว/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "กลับไปค้นหาห้องพัก" })).toBeInTheDocument();
    expect(createBooking.mock.calls[0][0].move_in_date).toBe(future(5));
  });

  test("ห้องไม่พบ (404)", async () => {
    getRoom.mockRejectedValue(new ApiError({ code: "not_found", message: "x", status: 404 }));
    renderAt("/rooms/rm-999/book");
    expect(await screen.findByText("ไม่พบห้องพัก หรือห้องนี้ไม่เปิดให้จองแล้ว")).toBeInTheDocument();
  });
});

describe("PaymentPage", () => {
  const booking = {
    id: "bkg-010", code: "PT-010", status: "pending_payment", stay_type: "daily", nights: 2, total_amount: 1000,
    branch_name: "ประชาอุทิศ 45", room_number: "201", room_id: "rm-001",
  };

  test("ส่งสลิป → ยืนยัน → modal สำเร็จ", async () => {
    getBooking.mockResolvedValue({ data: booking });
    getRoom.mockResolvedValue({ data: dailyRoom });
    submitPayment.mockResolvedValue({ data: { ...booking, status: "awaiting_review" } });
    renderAt("/bookings/bkg-010/payment");

    expect(await screen.findByDisplayValue("1000")).toBeInTheDocument();
    expect(screen.getByText(/กรุณาติดต่อสาขา/)).toBeInTheDocument(); // ไม่ตั้งค่า env บัญชี → ไม่โชว์เลขบัญชีตัวอย่าง

    fireEvent.click(screen.getByRole("button", { name: "ส่งหลักฐานการชำระเงิน" }));
    expect(await screen.findByText("กรุณาแนบสลิปการโอนเงิน")).toBeInTheDocument();

    const file = new File(["x"], "slip.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText("อัปโหลดหลักฐานการโอนเงิน"), { target: { files: [file] } });
    expect(await screen.findByText("slip.png")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "ส่งหลักฐานการชำระเงิน" }));
    fireEvent.click(await screen.findByRole("button", { name: "ยกเลิก" }));
    expect(submitPayment).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "ส่งหลักฐานการชำระเงิน" }));
    fireEvent.click(await screen.findByRole("button", { name: "ยืนยัน" }));
    expect(await screen.findByText("ยืนยันการชำระเงินสำเร็จ")).toBeInTheDocument();
    expect(submitPayment).toHaveBeenCalledWith("bkg-010", expect.objectContaining({ slip: file, amount: 1000 }));
    expect(screen.getByRole("link", { name: "ประวัติการจอง" })).toHaveAttribute("href", "/bookings");
  });

  test("ไฟล์ผิดชนิดถูกกันตั้งแต่เลือก", async () => {
    getBooking.mockResolvedValue({ data: booking });
    getRoom.mockResolvedValue({ data: dailyRoom });
    renderAt("/bookings/bkg-010/payment");
    await screen.findByDisplayValue("1000");
    fireEvent.change(screen.getByLabelText("อัปโหลดหลักฐานการโอนเงิน"), {
      target: { files: [new File(["x"], "a.pdf", { type: "application/pdf" })] },
    });
    expect(await screen.findByText("รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP")).toBeInTheDocument();
  });

  test("409 ตอนส่ง → ข้อความ + ลิงก์ประวัติ", async () => {
    getBooking.mockResolvedValue({ data: booking });
    getRoom.mockResolvedValue({ data: dailyRoom });
    submitPayment.mockRejectedValue(new ApiError({ code: "invalid_state", message: "รายการจองนี้ไม่อยู่ในสถานะที่แจ้งชำระเงินได้", status: 409 }));
    renderAt("/bookings/bkg-010/payment");
    await screen.findByDisplayValue("1000");
    fireEvent.change(screen.getByLabelText("อัปโหลดหลักฐานการโอนเงิน"), {
      target: { files: [new File(["x"], "s.jpg", { type: "image/jpeg" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: "ส่งหลักฐานการชำระเงิน" }));
    fireEvent.click(await screen.findByRole("button", { name: "ยืนยัน" }));
    expect(await screen.findByText(/ไม่อยู่ในสถานะที่แจ้งชำระเงินได้/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ไปหน้าประวัติการจอง" })).toBeInTheDocument();
  });

  test("ใบที่ส่งแล้ว ไม่แสดงฟอร์ม · ใบที่ถูกปฏิเสธแสดงเหตุผล · 404", async () => {
    getRoom.mockResolvedValue({ data: dailyRoom });
    getBooking.mockResolvedValueOnce({ data: { ...booking, status: "awaiting_review" } });
    const { unmount } = renderAt("/bookings/bkg-010/payment");
    expect(await screen.findByText(/กำลังรอผู้ดูแลตรวจสอบ/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "ส่งหลักฐานการชำระเงิน" })).not.toBeInTheDocument();
    unmount();

    getBooking.mockResolvedValueOnce({ data: { ...booking, latest_payment: { status: "rejected", reject_reason: "ยอดไม่ตรง" } } });
    const { unmount: unmount2 } = renderAt("/bookings/bkg-010/payment");
    expect(await screen.findByText(/เหตุผล: ยอดไม่ตรง/)).toBeInTheDocument();
    unmount2();

    getBooking.mockRejectedValueOnce(new ApiError({ code: "not_found", message: "x", status: 404 }));
    renderAt("/bookings/bkg-999/payment");
    expect(await screen.findByText("ไม่พบรายการจองนี้")).toBeInTheDocument();
  });
});
