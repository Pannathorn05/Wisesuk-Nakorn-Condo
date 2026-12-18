import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AdminShell } from "./AdminShell";
import { setTokens, clearTokens } from "../../utils/authStorage";

const admin = { id: "usr-a", role: "admin", first_name: "ประชา", last_name: "ใจดี", branch_name: "สาขาทดสอบ" };

function renderShell(user) {
  setTokens({ access_token: "a", refresh_token: "r", user }, { remember: true });
  return render(
    <MemoryRouter initialEntries={["/admin/profile"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<AdminShell />}>
          <Route path="/admin/profile" element={<p>เนื้อหา</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

afterEach(() => clearTokens());

test("FE-109 ต้องเปลี่ยนรหัสก่อน: เมนูอื่นกดไม่ได้ เหลือข้อมูลส่วนตัว + Logout", () => {
  renderShell({ ...admin, must_change_password: true });
  expect(screen.queryByRole("link", { name: "จัดการการจอง" })).toBeNull();
  // admin มี 6 เมนู → 5 เมนูถูกล็อก (เหลือข้อมูลส่วนตัว)
  const locked = screen.getAllByTitle("ตั้งรหัสผ่านใหม่ก่อนจึงจะใช้เมนูนี้ได้");
  expect(locked).toHaveLength(5);
  locked.forEach((el) => expect(el).toHaveAttribute("aria-disabled", "true"));
  expect(locked[1]).toHaveTextContent("จัดการการจอง");
  expect(screen.getByRole("link", { name: "ข้อมูลส่วนตัว" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Logout" })).toBeEnabled();
});

test("ธง false: เมนูทุกตัวเป็นลิงก์ปกติ", () => {
  renderShell({ ...admin, must_change_password: false });
  expect(screen.getByRole("link", { name: "จัดการการจอง" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "แดชบอร์ด" })).toBeInTheDocument();
  expect(screen.queryAllByTitle("ตั้งรหัสผ่านใหม่ก่อนจึงจะใช้เมนูนี้ได้")).toHaveLength(0);
});
