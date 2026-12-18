// การแสดงชื่อ/ตัวอักษรย่อของผู้ใช้ — ใช้ร่วมกันทั้งหน้าบ้าน (header, การ์ดโปรไฟล์) และระบบผู้ดูแล (หน้าโปรไฟล์ผู้ดูแล)

export function displayName(user, fallback = "สมาชิก") {
  return [user?.first_name, user?.last_name].filter(Boolean).join(" ") || fallback;
}

// ตัวอักษรในวงกลม avatar — ตัวแรกของชื่อ (ไม่มีชื่อใช้อีเมล) · ใช้ Array.from กันตัดกลางสระ/emoji
export function avatarInitial(user) {
  const source = (user?.first_name || user?.email || "").trim();
  const first = Array.from(source)[0];
  return first ? first.toUpperCase() : "?";
}
