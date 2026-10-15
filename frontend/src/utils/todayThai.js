// วันที่ที่เปิดดูหน้าแดชบอร์ด — prototype เขียน "สรุปข้อมูลประจำวันที่ 22 มิถุนายน 2569" แต่ไม่มี field นี้
// ใน API (ดู Gap ใน docs/task/frontend/07-superadmin-dashboard.md) จึงใช้วันที่ปัจจุบันฝั่ง client
// เป็นไทย พ.ศ. ห้าม hardcode วันที่ที่เห็นในภาพ — ใช้ร่วมกันทั้งแดชบอร์ด superadmin และ admin
export function todayThai() {
  return new Date().toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
}
