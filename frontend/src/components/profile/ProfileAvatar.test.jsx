import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ProfileAvatar } from "./ProfileAvatar";
import { deleteAvatar, uploadAvatar } from "../../api/meApi";
import { ApiError } from "../../api/client";

jest.mock("../../api/meApi");

const user = { id: "usr-1", first_name: "อรุณ", last_name: "ดีใจ", avatar_url: "" };

beforeEach(() => {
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

test("เลือกรูป → แสดงตัวอย่างก่อน ยังไม่ยิง API · ยกเลิก → ปิดหน้าต่าง รูปเดิมไม่เปลี่ยน", () => {
  const onChanged = jest.fn();
  const { container } = render(<ProfileAvatar user={user} onChanged={onChanged} />);
  pick(container, png());
  expect(screen.getByRole("dialog", { name: "ตัวอย่างรูปโปรไฟล์ใหม่" })).toBeInTheDocument();
  expect(screen.getByAltText("ตัวอย่างรูปโปรไฟล์ใหม่")).toHaveAttribute("src", "blob:preview");
  expect(uploadAvatar).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "ยกเลิก" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(uploadAvatar).not.toHaveBeenCalled();
  expect(onChanged).not.toHaveBeenCalled();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
});

test("กดยืนยัน → อัปโหลด สำเร็จแล้วปิดหน้าต่างและส่ง user ใหม่ให้หน้า", async () => {
  const saved = { ...user, avatar_url: "http://localhost:8080/files/ast-1" };
  uploadAvatar.mockResolvedValue({ data: saved });
  const onChanged = jest.fn();
  const { container } = render(<ProfileAvatar user={user} onChanged={onChanged} />);
  pick(container, png());
  fireEvent.click(screen.getByRole("button", { name: "ยืนยันเปลี่ยนรูป" }));
  expect(screen.getByRole("button", { name: "กำลังอัปโหลด..." })).toBeDisabled();
  await waitFor(() => expect(onChanged).toHaveBeenCalledWith(saved));
  expect(uploadAvatar).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("backend ตอบ 400 → ข้อความในหน้าต่าง ลองใหม่ได้ และรูปเดิมยังอยู่", async () => {
  uploadAvatar.mockRejectedValue(new ApiError({ code: "bad_request", message: "ไฟล์ต้องมีขนาดไม่เกิน 5 MB", status: 400 }));
  const onChanged = jest.fn();
  const { container } = render(<ProfileAvatar user={user} onChanged={onChanged} />);
  pick(container, png());
  fireEvent.click(screen.getByRole("button", { name: "ยืนยันเปลี่ยนรูป" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("ไฟล์ต้องมีขนาดไม่เกิน 5 MB");
  expect(onChanged).not.toHaveBeenCalled();
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "ยืนยันเปลี่ยนรูป" })).toBeEnabled();
  expect(screen.getByText("อ")).toBeInTheDocument(); // วงกลมในการ์ดยังเป็นตัวอักษรเดิม
});

describe("ลบรูปโปรไฟล์", () => {
  const withPhoto = { ...user, avatar_url: "http://localhost:8080/files/ast-1" };

  test("ไม่มีรูป / ไม่ส่ง onChanged → ไม่มีลิงก์ลบ", () => {
    const { rerender } = render(<ProfileAvatar user={user} onChanged={jest.fn()} />);
    expect(screen.queryByRole("button", { name: "ลบรูปโปรไฟล์" })).toBeNull();
    rerender(<ProfileAvatar user={withPhoto} />);
    expect(screen.queryByRole("button", { name: "ลบรูปโปรไฟล์" })).toBeNull();
  });

  test("ยกเลิกในหน้าต่าง → ไม่ยิง API", () => {
    render(<ProfileAvatar user={withPhoto} onChanged={jest.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "ลบรูปโปรไฟล์" }));
    expect(screen.getByRole("dialog", { name: "ลบรูปโปรไฟล์" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "ปิด" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(deleteAvatar).not.toHaveBeenCalled();
  });

  test("ยืนยัน → DELETE แล้วส่ง user ใหม่ให้ onChanged", async () => {
    const updated = { ...withPhoto, avatar_url: "" };
    deleteAvatar.mockResolvedValue({ data: updated });
    const onChanged = jest.fn();
    render(<ProfileAvatar user={withPhoto} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole("button", { name: "ลบรูปโปรไฟล์" }));
    fireEvent.click(screen.getByRole("button", { name: "ยืนยันลบรูป" }));
    await waitFor(() => expect(onChanged).toHaveBeenCalledWith(updated));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("ลบไม่สำเร็จ → ข้อความในหน้าต่าง ไม่เรียก onChanged", async () => {
    deleteAvatar.mockRejectedValue(new ApiError({ code: "internal_error", status: 500 }));
    const onChanged = jest.fn();
    render(<ProfileAvatar user={withPhoto} onChanged={onChanged} />);
    fireEvent.click(screen.getByRole("button", { name: "ลบรูปโปรไฟล์" }));
    fireEvent.click(screen.getByRole("button", { name: "ยืนยันลบรูป" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(onChanged).not.toHaveBeenCalled();
  });
});
