import { render, screen, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import { RequirePasswordChange, passwordChangeRedirect } from "./RequirePasswordChange";
import { setTokens, clearTokens } from "../../utils/authStorage";

const admin = { id: "usr-a", role: "admin", must_change_password: true };
const superadmin = { id: "usr-s", role: "superadmin", must_change_password: true };

describe("passwordChangeRedirect", () => {
  test("ธง true → ทุกหน้าในโซนผู้ดูแลพาไปหน้าเปลี่ยนรหัสของ role ตัวเอง", () => {
    expect(passwordChangeRedirect(admin, "/admin")).toBe("/admin/profile?tab=password");
    expect(passwordChangeRedirect(admin, "/admin/bookings", "?status=pending")).toBe("/admin/profile?tab=password");
    expect(passwordChangeRedirect(superadmin, "/superadmin/staff")).toBe("/superadmin/profile?tab=password");
    expect(passwordChangeRedirect(superadmin, "/superadmin/branches/brn-1")).toBe("/superadmin/profile?tab=password");
  });

  test("ธง true แต่อยู่หน้าโปรไฟล์แท็บข้อมูล → บังคับเป็นแท็บรหัสผ่าน · อยู่แท็บรหัสผ่านแล้ว → อยู่ต่อได้", () => {
    expect(passwordChangeRedirect(admin, "/admin/profile")).toBe("/admin/profile?tab=password");
    expect(passwordChangeRedirect(admin, "/admin/profile", "?tab=info")).toBe("/admin/profile?tab=password");
    expect(passwordChangeRedirect(admin, "/admin/profile", "?tab=password")).toBeNull();
    expect(passwordChangeRedirect(admin, "/admin/profile/", "?tab=password")).toBeNull();
    expect(passwordChangeRedirect(superadmin, "/superadmin/profile", "?tab=password")).toBeNull();
  });

  test("ธง false / ไม่มี field / ยังไม่ล็อกอิน / member → ไม่กัน", () => {
    expect(passwordChangeRedirect({ ...admin, must_change_password: false }, "/admin")).toBeNull();
    expect(passwordChangeRedirect({ id: "x", role: "admin" }, "/admin")).toBeNull();
    expect(passwordChangeRedirect(null, "/admin")).toBeNull();
    expect(passwordChangeRedirect({ role: "member", must_change_password: true }, "/profile")).toBeNull();
  });
});

function Where() {
  const loc = useLocation();
  return <p>ที่อยู่: {loc.pathname + loc.search}</p>;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<RequirePasswordChange />}>
          <Route path="/admin" element={<Where />} />
          <Route path="/admin/bookings" element={<Where />} />
          <Route path="/admin/profile" element={<Where />} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

afterEach(() => clearTokens());

test("ธง true: เปิด /admin/bookings → ไปหน้าเปลี่ยนรหัส (อ่านจาก authStorage เหมือนตอน reload)", () => {
  setTokens({ access_token: "a", refresh_token: "r", user: admin }, { remember: true });
  renderAt("/admin/bookings");
  expect(screen.getByText("ที่อยู่: /admin/profile?tab=password")).toBeInTheDocument();
});

test("ธง false: ใช้งานหน้าเดิมได้ตามปกติ", () => {
  setTokens({ access_token: "a", refresh_token: "r", user: { ...admin, must_change_password: false } }, { remember: true });
  renderAt("/admin/bookings");
  expect(screen.getByText("ที่อยู่: /admin/bookings")).toBeInTheDocument();
});

test("ธงเปลี่ยนเป็น true ระหว่างเปิดหน้าอยู่ → พาไปหน้าเปลี่ยนรหัสทันที", () => {
  setTokens({ access_token: "a", refresh_token: "r", user: { ...admin, must_change_password: false } }, { remember: true });
  renderAt("/admin");
  expect(screen.getByText("ที่อยู่: /admin")).toBeInTheDocument();
  act(() => setTokens({ user: admin }));
  expect(screen.getByText("ที่อยู่: /admin/profile?tab=password")).toBeInTheDocument();
});
