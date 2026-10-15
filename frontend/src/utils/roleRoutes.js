// ปลายทางหลัง login แยกตาม role — ไม่ได้คิดเอง แต่ตามที่ docs/openapi.yaml เขียนกำกับ UserRole ไว้ว่า
// "frontend ใช้ค่านี้ตัดสินใจว่าจะพาผู้ใช้ไปหน้าไหนหลังล็อกอิน
//  (member → หน้าสมาชิก, admin → หน้าผู้ดูแล, superadmin → หน้าหัวหน้าผู้ดูแล)"
//
// หน้าสมาชิกยังไม่อยู่ในขอบเขต (docs/c.md ข้อ 5) ตอนนี้ member จึงกลับหน้าแรก
// ส่วน admin/superadmin ไปแดชบอร์ดของตัวเอง (ภาพ 60 / ภาพ 52)
const HOME_BY_ROLE = {
  member: "/",
  admin: "/admin",
  superadmin: "/superadmin",
};

export const ADMIN_ROLES = ["admin", "superadmin"];

export function getHomePathForRole(role) {
  return HOME_BY_ROLE[role] || "/";
}

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

// แยกประตู login (ผู้ใช้กำหนด 2026-10-15): /login = สมาชิกเท่านั้น · /admin/login = admin/superadmin เท่านั้น
// backend มี POST /auth/login เส้นเดียวทุกบทบาท (SPEC AC-2) และตอบ 200 ให้ทุกคนที่รหัสถูก → การกันเป็นหน้าที่ frontend
export const MEMBER_LOGIN_ROLES = ["member"];
export const ADMIN_LOGIN_ROLES = ADMIN_ROLES;
