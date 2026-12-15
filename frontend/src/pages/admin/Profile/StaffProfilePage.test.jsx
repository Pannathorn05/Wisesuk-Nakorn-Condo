import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { StaffProfilePage } from "./StaffProfilePage";
import { getMe, updateMe } from "../../../api/meApi";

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

afterEach(() => jest.clearAllMocks());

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

test("โหลด /me ไม่สำเร็จ → error พร้อมปุ่มลองใหม่", async () => {
  getMe.mockRejectedValue(new Error("boom"));
  renderPage();
  expect(await screen.findByRole("button", { name: "ลองใหม่" })).toBeInTheDocument();
});
