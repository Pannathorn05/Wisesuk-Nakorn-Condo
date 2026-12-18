import { webcrypto } from "crypto";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { StaffPage } from "./StaffPage";
import { listStaff, listAllBranches, updateStaff } from "../../../api/superadminApi";
import { setTokens, clearTokens } from "../../../utils/authStorage";

jest.mock("../../../api/superadminApi");

const me = { id: "usr-me", role: "superadmin", first_name: "สมชาย", last_name: "วิเศษสุข", email: "me@example.com", phone: "02-872-7800" };
const other = { id: "usr-sa2", role: "superadmin", first_name: "สมหญิง", last_name: "สำรอง", email: "sa2@example.com", phone: "" };
const admin = { id: "usr-a1", role: "admin", first_name: "ประชา", last_name: "ใจดี", email: "a1@example.com", phone: "0800000001", branch_id: "br-1", name_prefix: "mr", is_active: true };

beforeAll(() => {
  if (!window.crypto?.getRandomValues) Object.defineProperty(window, "crypto", { value: webcrypto });
});

beforeEach(() => {
  setTokens({ access_token: "a", refresh_token: "r", user: me });
  listStaff.mockResolvedValue({ data: [me, other, admin] });
  listAllBranches.mockResolvedValue({ data: [{ id: "br-1", name: "สาขาทดสอบ" }] });
  updateStaff.mockResolvedValue({ data: admin });
});

afterEach(() => clearTokens());

async function openReset(name) {
  render(<StaffPage />);
  fireEvent.click(await screen.findByRole("button", { name: `รีเซ็ตรหัสผ่าน ${name}` }));
  return screen.getByRole("dialog", { name: "รีเซ็ตรหัสผ่าน" });
}

test("ปุ่มรีเซ็ตมีในแถว admin และ superadmin คนอื่น แต่ไม่มีในแถวตัวเอง", async () => {
  render(<StaffPage />);
  expect(await screen.findByRole("button", { name: "รีเซ็ตรหัสผ่าน ประชา ใจดี" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "รีเซ็ตรหัสผ่าน สมหญิง สำรอง" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "รีเซ็ตรหัสผ่าน สมชาย วิเศษสุข" })).not.toBeInTheDocument();
});

test("สุ่มรหัสแล้วบันทึก: admin ส่ง branch_id เดิม แล้วปิดหน้าต่างพร้อมข้อความ ไม่แสดงรหัสอีก", async () => {
  const dialog = await openReset("ประชา ใจดี");
  expect(dialog).toHaveTextContent("ประชา ใจดี จะถูกออกจากระบบทุกอุปกรณ์");

  fireEvent.click(within(dialog).getByRole("button", { name: "สุ่มรหัส" }));
  const generated = within(dialog).getByLabelText("รหัสที่สุ่มได้").textContent;
  expect(within(dialog).getByLabelText("รหัสผ่านใหม่")).toHaveValue(generated);
  expect(within(dialog).getByLabelText("ยืนยันรหัสผ่านใหม่")).toHaveValue(generated);

  fireEvent.click(within(dialog).getByRole("button", { name: "ตั้งรหัสผ่านใหม่" }));
  await waitFor(() =>
    expect(updateStaff).toHaveBeenCalledWith("usr-a1", {
      first_name: "ประชา",
      last_name: "ใจดี",
      phone: "0800000001",
      password: generated,
      branch_id: "br-1",
    })
  );
  expect(await screen.findByText(/ตั้งรหัสใหม่ให้ ประชา ใจดี แล้ว/)).toBeInTheDocument();
  expect(screen.queryByRole("dialog", { name: "รีเซ็ตรหัสผ่าน" })).not.toBeInTheDocument();
  expect(screen.queryByText(generated)).not.toBeInTheDocument();
  expect(listStaff).toHaveBeenCalledTimes(2);
});

test("superadmin คนอื่น: body ไม่มี branch_id", async () => {
  const dialog = await openReset("สมหญิง สำรอง");
  fireEvent.change(within(dialog).getByLabelText("รหัสผ่านใหม่"), { target: { value: "abcd1234" } });
  fireEvent.change(within(dialog).getByLabelText("ยืนยันรหัสผ่านใหม่"), { target: { value: "abcd1234" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "ตั้งรหัสผ่านใหม่" }));
  await waitFor(() =>
    expect(updateStaff).toHaveBeenCalledWith("usr-sa2", {
      first_name: "สมหญิง",
      last_name: "สำรอง",
      phone: "",
      password: "abcd1234",
    })
  );
});

test("รหัสผิดกฎ / ยืนยันไม่ตรง → ไม่ยิง API", async () => {
  const dialog = await openReset("ประชา ใจดี");
  fireEvent.change(within(dialog).getByLabelText("รหัสผ่านใหม่"), { target: { value: "abcdefgh" } });
  fireEvent.change(within(dialog).getByLabelText("ยืนยันรหัสผ่านใหม่"), { target: { value: "abcdefgx" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "ตั้งรหัสผ่านใหม่" }));
  expect(within(dialog).getByText("รหัสผ่านต้องมีทั้งตัวอักษรและตัวเลข")).toBeInTheDocument();
  expect(within(dialog).getByText("รหัสผ่านยืนยันไม่ตรงกัน")).toBeInTheDocument();
  expect(updateStaff).not.toHaveBeenCalled();
});

test("422 fields.password แสดงใต้ช่อง · error อื่นแสดงในหน้าต่าง", async () => {
  updateStaff.mockRejectedValueOnce(Object.assign(new Error("ข้อมูลไม่ถูกต้อง"), { fields: { password: "รหัสผ่านไม่ผ่านกฎ" } }));
  updateStaff.mockRejectedValueOnce(new Error("เชื่อมต่อไม่สำเร็จ"));
  const dialog = await openReset("ประชา ใจดี");
  fireEvent.change(within(dialog).getByLabelText("รหัสผ่านใหม่"), { target: { value: "abcd1234" } });
  fireEvent.change(within(dialog).getByLabelText("ยืนยันรหัสผ่านใหม่"), { target: { value: "abcd1234" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "ตั้งรหัสผ่านใหม่" }));
  expect(await within(dialog).findByText("รหัสผ่านไม่ผ่านกฎ")).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole("button", { name: "ตั้งรหัสผ่านใหม่" }));
  expect(await within(dialog).findByRole("alert")).toHaveTextContent("เชื่อมต่อไม่สำเร็จ");
  expect(screen.getByRole("dialog", { name: "รีเซ็ตรหัสผ่าน" })).toBeInTheDocument();
});
