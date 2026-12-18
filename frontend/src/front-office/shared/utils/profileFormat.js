// การแสดงผลในการ์ดโปรไฟล์ (ภาพ 25) — แยกเป็น util เพื่อ test ได้และใช้ซ้ำตอนทำหน้าประวัติการจอง (ภาพ 27)

const MONTHS_TH = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

// "เป็นสมาชิกมาตั้งแต่" จาก created_at → "มกราคม 2026" (ปี ค.ศ. ตามภาพ 25) · ค่าผิดรูป → "-"
export function formatMemberSince(createdAt) {
  if (!createdAt) return "-";
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return "-";
  return `${MONTHS_TH[d.getMonth()]} ${d.getFullYear()}`;
}

// จำนวนการจอง: null = ดึงไม่ได้ → "-" (ไม่ทำให้ทั้งการ์ดพัง) · 0 ต้องแสดง "0 รายการ"
export function formatBookingCount(count) {
  if (count === null || count === undefined) return "-";
  return `${count.toLocaleString("th-TH")} รายการ`;
}
