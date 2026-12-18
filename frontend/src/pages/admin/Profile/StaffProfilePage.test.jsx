import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StaffProfilePage } from "./StaffProfilePage";
import { getMe, updateMe } from "../../../api/meApi";
import { setTokens, clearTokens } from "../../../utils/authStorage";

jest.mock("../../../api/meApi");

const superadmin = {
  id: "usr-super",
  role: "superadmin",
  first_name: "สมชาย",
  last_name: "วิเศษสุข",
  email: "super@example.com",
  phone: "02-872-7800",
};
const admin = {
  id: "usr-admin",
  role: "admin",
  first_name: "ประชา",
  last_name: "ใจดี",
  email: "admin@example.com",
  phone: "080-000-0001",
  branch_name: "สาขาทดสอบ",
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/admin/profile"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <StaffProfilePage />
    </MemoryRouter>
  );
}

afterEach(() => {
  jest.clearAllMocks();
  clearTokens();
});

test("superadmin: เบอร์บริษัทล็อก แสดงรูปแบบเดิม และบันทึกส่งเบอร์เดิมกลับไป", async () => {
  getMe.mockResolvedValue({ data: superadmin });
  updateMe.mockResolvedValue({ data: { ...superadmin, first_name: "สมชาย2" } });
  renderPage();

  const phone = await screen.findByLabelText("เบอร์โทรศัพท์");
  expect(phone).toHaveValue("02-872-7800");
  expect(screen.getByText("เบอร์ติดต่อของบริษัท ไม่สามารถแก้ไขได้")).toBeInTheDocument();
  expect(screen.queryByText("จำนวนการจองทั้งหมด")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "แก้ไขข้อมูล" }));
  expect(phone).toHaveAttribute("readonly");
  fireEvent.change(screen.getByLabelText("ชื่อ"), { target: { value: "สมชาย2" } });
  fireEvent.click(screen.getByRole("button", { name: "บันทึกข้อมูล" }));

  // FE-106: หน้าต่างยืนยันแสดงเฉพาะช่องที่เปลี่ยน ยังไม่ยิง API
  const dialog = screen.getByRole("dialog", { name: "ยืนยันการแก้ไขข้อมูล" });
  expect(dialog).toHaveTextContent("ชื่อสมชาย → เปลี่ยนเป็น สมชาย2");
  expect(dialog).not.toHaveTextContent("เบอร์โทรศัพท์");
  expect(updateMe).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "ยืนยันบันทึก" }));

  await waitFor(() => expect(updateMe).toHaveBeenCalledTimes(1));
  expect(updateMe.mock.calls[0][0]).toMatchObject({ first_name: "สมชาย2", phone: "02-872-7800" });
});

test("admin: เบอร์แสดงแบบมีขีด แก้ได้เป็นตัวเลขล้วน 10 หลัก", async () => {
  getMe.mockResolvedValue({ data: admin });
  renderPage();

  const phone = await screen.findByLabelText("เบอร์โทรศัพท์");
  expect(phone).toHaveValue("080-000-0001");
  expect(screen.getByText("ผู้ดูแล · สาขาทดสอบ")).toBeInTheDocument();
  expect(screen.queryByText("เบอร์ติดต่อของบริษัท ไม่สามารถแก้ไขได้")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "แก้ไขข้อมูล" }));
  expect(phone).toHaveValue("0800000001");
  expect(phone).not.toHaveAttribute("readonly");
});

test("กดยกเลิกในหน้าต่างยืนยัน → ไม่บันทึก ค่าที่แก้ยังอยู่ในฟอร์ม · ระบบพัง → แจ้งในหน้าต่าง ลองใหม่ได้", async () => {
  getMe.mockResolvedValue({ data: admin });
  updateMe.mockRejectedValueOnce(new Error("เชื่อมต่อไม่ได้"));
  renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "แก้ไขข้อมูล" }));
  fireEvent.change(screen.getByLabelText("เบอร์โทรศัพท์"), { target: { value: "0811111111" } });
  fireEvent.click(screen.getByRole("button", { name: "บันทึกข้อมูล" }));
  expect(screen.getByRole("dialog")).toHaveTextContent("เบอร์โทรศัพท์080-000-0001 → เปลี่ยนเป็น 081-111-1111");

  fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "ยกเลิก" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(updateMe).not.toHaveBeenCalled();
  expect(screen.getByLabelText("เบอร์โทรศัพท์")).toHaveValue("0811111111");

  fireEvent.click(screen.getByRole("button", { name: "บันทึกข้อมูล" }));
  fireEvent.click(screen.getByRole("button", { name: "ยืนยันบันทึก" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("เชื่อมต่อไม่ได้");
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "ยืนยันบันทึก" })).toBeEnabled();
});

test("โหลด /me ไม่สำเร็จ → error พร้อมปุ่มลองใหม่", async () => {
  getMe.mockRejectedValue(new Error("boom"));
  renderPage();
  expect(await screen.findByRole("button", { name: "ลองใหม่" })).toBeInTheDocument();
});

test("FE-109 โหมดบังคับเปลี่ยนรหัส: ไม่มีแท็บ ไม่มีปุ่มกล้อง มีกล่องแจ้งและคำอธิบายใต้ช่องรหัสปัจจุบัน", async () => {
  const forcedAdmin = { ...admin, must_change_password: true };
  setTokens({ access_token: "a", refresh_token: "r", user: forcedAdmin }, { remember: true });
  getMe.mockResolvedValue({ data: forcedAdmin });
  renderPage();

  expect(await screen.findByText("บัญชีนี้ยังใช้รหัสผ่านตั้งต้น")).toBeInTheDocument();
  expect(screen.queryByRole("tablist")).toBeNull();
  expect(screen.queryByRole("button", { name: "เปลี่ยนรูปโปรไฟล์" })).toBeNull();
  expect(screen.getByLabelText("รหัสผ่านปัจจุบัน")).toBeInTheDocument();
  expect(screen.getByText("คือรหัสที่ได้รับจากหัวหน้าผู้ดูแลระบบ")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "แก้ไขข้อมูล" })).toBeNull();
});

test("ธง false: หน้าโปรไฟล์ผู้ดูแลเหมือนเดิม (มีแท็บ ปุ่มกล้อง ไม่มีกล่องแจ้ง)", async () => {
  setTokens({ access_token: "a", refresh_token: "r", user: { ...admin, must_change_password: false } }, { remember: true });
  getMe.mockResolvedValue({ data: { ...admin, must_change_password: false } });
  renderPage();

  expect(await screen.findByRole("tablist")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "เปลี่ยนรูปโปรไฟล์" })).toBeInTheDocument();
  expect(screen.queryByText("บัญชีนี้ยังใช้รหัสผ่านตั้งต้น")).toBeNull();
});
