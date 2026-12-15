# front-office — หน้าบ้าน (Guest / Member)

จัดเป็นโมดูลตามหน้าที่ (จัดเมื่อ 2026-10-16) — แต่ละโมดูลมีหน้า (page) ของตัวเองที่ราก และแยก `components/` `hooks/` `utils/` ตามต้องใช้

| โมดูล | URL | หน้า |
|---|---|---|
| `home/` | `/` | `HomePage` + `components/` (Hero, Facilities, Branches, StayType, CTA) |
| `branches/` | `/branches`, `/branches/:id`, `/branches/:id/map` | `BranchesPage`, `BranchDetailPage` + `components/` + `utils/` (chips, stay, nearby, map, LINE) |
| `rooms/` | `/rooms`, `/rooms/:id` | `RoomsPage`, `RoomDetailPage` (placeholder) + `components/` (filter bar, การ์ดห้อง, modal จอง) + `hooks/useRoomSearch` + `utils/` |
| `contact/` | `/contact` | `ContactPage` + `components/ContactBranchCard` |
| `auth/` | `/login`, `/register` | `LoginPage` (รับเฉพาะสมาชิก), `RegisterPage` |
| `profile/` | `/profile` (member) | `ProfilePage` + `utils/` (test) — ฟอร์ม/แท็บ/รูปโปรไฟล์ใช้ร่วมกับผู้ดูแล อยู่ที่ `src/components/profile/` (FE-104) |
| `booking/` | `/rooms/:id/book`, `/bookings/:id/payment` (member) | `BookRoomPage`, `PaymentPage` + `components/` (การ์ดห้อง, กล่องสรุปยอด, modal, อัปโหลดสลิป) + `utils/` (กฎฟอร์มจอง/ชำระเงิน) |
| `bookings/` | `/bookings` (member) | `MyBookingsPage` + `hooks/useMyBookings` (รายการ, รายละเอียดใบรอชำระ, อาคาร/ชั้น) + `utils/` · การ์ดใบจองใช้ `components/booking/BookingCard` (ส่วนกลาง ใช้ร่วมกับ admin) |
| `layout/` | ทุกหน้า | `GuestLayout`, `Header`, `Footer`, `UserMenu`, `NotificationBell`, `LogoutConfirmModal` |
| `shared/` | — | ใช้ข้ามโมดูลหน้าบ้าน: `hooks/useBranches`, `hooks/useCarousel`, `hooks/useProfile`, `assets/branchPhotos`, `components/ComingSoonPage`, `components/AccountLayout` + `ProfileSummaryCard` (หน้าบัญชีสมาชิก), `components/DateFilterDropdown` + `utils/calendar` (ปฏิทิน — หน้าค้นหาและหน้าจอง), `utils/roomChips`, `utils/profileFormat` |

## กติกาการวางไฟล์

1. ใช้แค่ในโมดูลเดียว → อยู่ในโมดูลนั้น
2. ใช้หลายโมดูลของหน้าบ้าน → `front-office/shared/`
3. ใช้ร่วมกับหลังบ้าน (admin / superadmin) → **อยู่นอก `front-office/`** ที่ส่วนกลางของแอป เช่น
   `components/common/` (`FilterDropdown`, `Pagination`, `Skeleton`, …), `components/auth/` (`AuthCard`, `AuthInput`, `RequireRole`),
   `hooks/` (`useAsync`, `useClickOutside`, `useBranchDetail`), `utils/` (`authStorage`, `authValidation`, `roleRoutes`, `formatPrice`, `bookingFormat`), `api/`
4. หน้าบ้านห้าม import จาก `pages/admin` / `pages/superadmin` และหลังบ้านห้าม import จาก `front-office/` (ถ้าจำเป็นต้องใช้ ให้ย้ายของชิ้นนั้นไปส่วนกลางก่อน)

เส้นทางทั้งหมดยังอยู่ที่ `src/routes/AppRoutes.jsx`
