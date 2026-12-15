import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ProfileAvatar } from "./ProfileAvatar";
import { uploadAvatar } from "../../api/meApi";
import { ApiError } from "../../api/client";

jest.mock("../../api/meApi");

const user = { id: "usr-1", first_name: "อรุณ", last_name: "ดีใจ", avatar_url: "" };

beforeAll(() => {
  global.URL.createObjectURL = jest.fn(() => "blob:preview");
  global.URL.revokeObjectURL = jest.fn();
});
afterEach(() => jest.clearAllMocks());

function pick(_container, file) {
  fireEvent.change(screen.getByLabelText("เลือกไฟล์รูปโปรไฟล์"), { target: { files: [file] } });
}
const png = (size = 1000) => Object.defineProperty(new File(["x"], "me.png", { type: "image/png" }), "size", { value: size });

test("ไม่ส่ง onChanged → ไม่มีปุ่มกล้อง (หน้า /bookings)", () => {
  render(<ProfileAvatar user={user} />);
  expect(screen.queryByRole("button", { name: "เปลี่ยนรูปโปรไฟล์" })).toBeNull();
  expect(screen.getByText("อ")).toBeInTheDocument();
});

test("ไฟล์ผิดชนิด → ข้อความ error และไม่ยิง API", () => {
  const { container } = render(<ProfileAvatar user={user} onChanged={jest.fn()} />);
  pick(container, new File(["x"], "doc.pdf", { type: "application/pdf" }));
  expect(screen.getByRole("alert")).toHaveTextContent("JPG, PNG หรือ WEBP");
  expect(uploadAvatar).not.toHaveBeenCalled();
});

test("ไฟล์ใหญ่เกิน 5MB → ข้อความ error และไม่ยิง API", () => {
  const { container } = render(<ProfileAvatar user={user} onChanged={jest.fn()} />);
  pick(container, png(5 * 1024 * 1024 + 1));
  expect(screen.getByRole("alert")).toHaveTextContent("5MB");
  expect(uploadAvatar).not.toHaveBeenCalled();
});

test("สำเร็จ → ส่ง user ใหม่ให้หน้า", async () => {
  const saved = { ...user, avatar_url: "http://localhost:8080/files/ast-1" };
  uploadAvatar.mockResolvedValue({ data: saved });
  const onChanged = jest.fn();
  const { container } = render(<ProfileAvatar user={user} onChanged={onChanged} />);
  pick(container, png());
  expect(screen.getByText("กำลังอัปโหลดรูป...")).toBeInTheDocument();
  await waitFor(() => expect(onChanged).toHaveBeenCalledWith(saved));
  expect(uploadAvatar).toHaveBeenCalledTimes(1);
});

test("backend ตอบ 400 → แสดงข้อความจาก backend และรูปเดิมยังอยู่", async () => {
  uploadAvatar.mockRejectedValue(new ApiError({ code: "bad_request", message: "ไฟล์ต้องมีขนาดไม่เกิน 5 MB", status: 400 }));
  const onChanged = jest.fn();
  const { container } = render(<ProfileAvatar user={user} onChanged={onChanged} />);
  pick(container, png());
  expect(await screen.findByRole("alert")).toHaveTextContent("ไฟล์ต้องมีขนาดไม่เกิน 5 MB");
  expect(onChanged).not.toHaveBeenCalled();
  // วงกลมรูปเป็น aria-hidden (รูปตกแต่ง) หาด้วย role ไม่ได้
  // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
  expect(container.querySelector("img")).toBeNull();
});
