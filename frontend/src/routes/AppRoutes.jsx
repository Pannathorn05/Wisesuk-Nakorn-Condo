import { Routes, Route } from "react-router-dom";
import { GuestLayout } from "../front-office/layout/GuestLayout";
import { AdminAuthLayout } from "../components/layout/AdminAuthLayout";
import { AdminShell } from "../components/layout/AdminShell";
import { RequireRole } from "../components/auth/RequireRole";
import { RequirePasswordChange } from "../components/auth/RequirePasswordChange";
import { HomePage } from "../front-office/home/HomePage";
import { BranchesPage } from "../front-office/branches/BranchesPage";
import { BranchDetailPage } from "../front-office/branches/BranchDetailPage";
import { RoomsPage } from "../front-office/rooms/RoomsPage";
import { RoomDetailPage } from "../front-office/rooms/RoomDetailPage";
import { ContactPage } from "../front-office/contact/ContactPage";
import { LoginPage } from "../front-office/auth/LoginPage";
import { RegisterPage } from "../front-office/auth/RegisterPage";
import { AdminLoginPage } from "../pages/admin/AdminLogin/AdminLoginPage";
import { AdminDashboardPage } from "../pages/admin/Dashboard/AdminDashboardPage";
import { AdminBookingsPage } from "../pages/admin/Bookings/AdminBookingsPage";
import { AdminRoomsPage } from "../pages/admin/Rooms/AdminRoomsPage";
import { AdminBranchPage } from "../pages/admin/Branch/AdminBranchPage";
import { AdminMembersPage } from "../pages/admin/Members/AdminMembersPage";
import { SuperAdminDashboardPage } from "../pages/superadmin/Dashboard/SuperAdminDashboardPage";
import { StaffPage } from "../pages/superadmin/Staff/StaffPage";
import { BranchesPage as SuperAdminBranchesPage } from "../pages/superadmin/Branches/BranchesPage";
import { BranchEditPage } from "../pages/superadmin/BranchEdit/BranchEditPage";
import { ActivityLogsPage } from "../pages/superadmin/ActivityLogs/ActivityLogsPage";
import { StaffProfilePage } from "../pages/admin/Profile/StaffProfilePage";
import { ProfilePage } from "../front-office/profile/ProfilePage";
import { MyBookingsPage } from "../front-office/bookings/MyBookingsPage";
import { BookRoomPage } from "../front-office/booking/BookRoomPage";
import { PaymentPage } from "../front-office/booking/PaymentPage";
import { NotFoundPage } from "../pages/NotFoundPage";

// เส้นทางฝั่ง Guest ตาม docs/c.md ข้อ 9 + โซนผู้ดูแล (docs/task/frontend/06-admin-login.md)
// แตก task ทีละหน้าใน docs/Task-FE/ — ตอนนี้ไม่มี route ไหนเป็น placeholder แล้ว (ComingSoonPage ยังใช้ใน RoomDetailPage)
export function AppRoutes() {
  return (
    <Routes>
      {/* โซน Guest — header เมนูเต็ม + footer */}
      <Route element={<GuestLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/branches" element={<BranchesPage />} />
        <Route path="/branches/:branchId" element={<BranchDetailPage />} />
        <Route path="/branches/:branchId/map" element={<BranchDetailPage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/rooms/:roomId" element={<RoomDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/* ปลายทางของเมนูชื่อผู้ใช้ (ภาพ 23) — เฉพาะสมาชิก · ยังไม่ login → ไปหน้า login ของสมาชิก ไม่ใช่ /admin/login
            /profile (16-member-profile.md) และ /bookings (17-member-bookings.md) ทำจริงแล้ว */}
        <Route element={<RequireRole roles={["member"]} redirectTo="/login" />}>
          <Route path="/bookings" element={<MyBookingsPage />} />
          {/* booking flow (18-member-booking-payment.md): จอง → ชำระเงิน/อัปโหลดสลิป */}
          <Route path="/rooms/:roomId/book" element={<BookRoomPage />} />
          <Route path="/bookings/:bookingId/payment" element={<PaymentPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* โซนผู้ดูแล: หน้า login — header โลโก้อย่างเดียว ไม่มี footer */}
      <Route element={<AdminAuthLayout />}>
        <Route path="/admin/login" element={<AdminLoginPage />} />
      </Route>

      {/* โซนผู้ดูแล (admin รายสาขา) — layout sidebar เดียวกับ superadmin (ภาพ 60)
          ทำจริงแล้ว: แดชบอร์ด (11-admin-dashboard.md) + จัดการการจอง (12-admin-bookings.md) + จัดการห้องพัก (13-admin-rooms.md) + รายละเอียดสาขา (14-admin-branch.md) + สมาชิก (15-admin-members.md) — ครบทั้ง 5 เมนูแล้ว */}
      <Route element={<RequireRole roles={["admin"]} />}>
        <Route element={<AdminShell />}>
          {/* ยังมีธง must_change_password → ทุกหน้าพาไป /admin/profile?tab=password (FE-108) */}
          <Route element={<RequirePasswordChange />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
            <Route path="/admin/rooms" element={<AdminRoomsPage />} />
            <Route path="/admin/branch" element={<AdminBranchPage />} />
            <Route path="/admin/members" element={<AdminMembersPage />} />
            {/* ข้อมูลส่วนตัวผู้ดูแล (FE-104) — ไม่มีใน prototype ผู้ใช้สั่งเพิ่ม · หน้าเดียวกับ /superadmin/profile */}
            <Route path="/admin/profile" element={<StaffProfilePage />} />
          </Route>
        </Route>
      </Route>

      {/* โซนหัวหน้าผู้ดูแล — layout sidebar (ภาพ 52) แดชบอร์ดทำจริงแล้ว
          ครบทั้ง 4 เมนูแล้ว (docs/c.md ข้อ 5) */}
      <Route element={<RequireRole roles={["superadmin"]} />}>
        <Route element={<AdminShell />}>
          <Route element={<RequirePasswordChange />}>
            <Route path="/superadmin" element={<SuperAdminDashboardPage />} />
            <Route path="/superadmin/staff" element={<StaffPage />} />
            <Route path="/superadmin/branches" element={<SuperAdminBranchesPage />} />
            <Route path="/superadmin/branches/:branchId" element={<BranchEditPage />} />
            <Route path="/superadmin/activity-logs" element={<ActivityLogsPage />} />
            <Route path="/superadmin/profile" element={<StaffProfilePage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
