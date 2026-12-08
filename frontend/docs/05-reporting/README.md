# 05 Reporting (หน้าเว็บ)

แดชบอร์ดของ superadmin และ admin และหน้าประวัติการใช้งาน · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/05-reporting](../../../backend/docs/05-reporting/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [001-dashboard](001-dashboard/) | `/superadmin`, `/admin` + layout `AdminShell` | 38 (และข้อแดชบอร์ดของ AC-49 ดู 04-booking/003) | FE-30–FE-34, FE-52–FE-56, FE-101 | เสร็จ |
| [002-activity-log](002-activity-log/) | `/superadmin/activity-logs` | 41 | FE-47–FE-51 | เสร็จ |

## ขอบเขตโค้ด
`src/components/layout/AdminShell.jsx`, `src/components/admin/StatTile.jsx`, `src/api/adminApi.jsx` (แดชบอร์ด, activity log), `src/hooks/useAdminDashboard.jsx`, `src/hooks/useLatestBookings.jsx`, `src/hooks/useActivityLogs.jsx`, `src/utils/activityLog.jsx`, `src/utils/todayThai.jsx`, `src/pages/superadmin/Dashboard/`, `src/pages/superadmin/ActivityLogs/`, `src/pages/admin/Dashboard/`
