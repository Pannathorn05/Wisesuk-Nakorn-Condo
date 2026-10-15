import { formatPrice } from "./formatPrice";

// แปลงค่าของ Booking (docs/openapi.yaml) เป็นข้อความที่แสดงในตาราง "รายการจองล่าสุด" (ภาพ 60)
// ดู Gap ใน docs/task/frontend/11-admin-dashboard.md

// BookingStatus มี 4 ค่าเท่านั้น — ไม่มี "rejected" เพราะการปฏิเสธเด้งใบกลับเป็น pending_payment
// และรายการไม่แนบ latest_payment ของใบ pending_payment → แยกใบที่ถูกปฏิเสธไม่ได้ จึงห้ามเดาว่าเป็น "ปฏิเสธ"
// tone ใช้เลือกสี badge: warning = เหลือง (รอตรวจสอบ ตามภาพ) · success = เขียว · danger = แดง · neutral = เทา
const STATUS = {
  pending_payment: { label: "รอชำระเงิน", tone: "neutral" },
  awaiting_review: { label: "รอตรวจสอบ", tone: "warning" },
  approved: { label: "อนุมัติ", tone: "success" },
  cancelled: { label: "ยกเลิก", tone: "danger" },
};

const STAY_TYPE_LABELS = {
  daily: "รายวัน",
  monthly: "รายเดือน",
};

// ค่าใหม่ที่ backend เพิ่มทีหลังโชว์เป็นค่าดิบ ดีกว่าโชว์ว่างหรือแปลมั่ว
export function getBookingStatus(status) {
  return STATUS[status] || { label: status || "-", tone: "neutral" };
}

export function getStayTypeLabel(stayType) {
  return STAY_TYPE_LABELS[stayType] || stayType || "-";
}

// "22-03-2026" ตามภาพ 60 — คิดตามเวลาไทยเสมอ (created_at อาจมาเป็น UTC) ไม่ขึ้นกับ timezone ของเครื่อง
const DATE_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatBookingDate(isoString) {
  const p = bangkokParts(isoString, DATE_PARTS);
  return p ? `${p.day}-${p.month}-${p.year}` : "-";
}

// "22-03-2026 14:30" — วันเวลาแบบเดียวกับวันที่จอง ใช้กับเวลาโอนเงิน/วันนัดทำสัญญา
const DATE_TIME_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function bangkokParts(isoString, formatter) {
  const d = new Date(isoString);
  if (!isoString || Number.isNaN(d.getTime())) return null;
  return Object.fromEntries(formatter.formatToParts(d).map((p) => [p.type, p.value]));
}

export function formatBookingDateTime(isoString) {
  const p = bangkokParts(isoString, DATE_TIME_PARTS);
  return p ? `${p.day}-${p.month}-${p.year} ${p.hour}:${p.minute}` : "-";
}

// ค่าเริ่มของช่อง <input type="datetime-local"> (YYYY-MM-DDTHH:MM) ตามเวลาไทย — ไม่ขึ้นกับ timezone ของเครื่อง
export function toBangkokInputValue(isoString) {
  const p = bangkokParts(isoString, DATE_TIME_PARTS);
  return p ? `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}` : "";
}

// ค่าจากช่อง datetime-local ถือเป็นเวลาไทยเสมอ → RFC3339 ที่มี +07:00 ชัดเจน (spec รับรูปแบบนี้)
export function bangkokInputToRfc3339(value) {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value || "") ? `${value}:00+07:00` : "";
}

// PaymentStatus ของการแจ้งชำระ (ต่างจาก BookingStatus — อันนี้มี rejected จริง)
const PAYMENT_STATUS_LABELS = {
  submitted: "รอตรวจสอบ",
  approved: "อนุมัติแล้ว",
  rejected: "ปฏิเสธ",
};

export function getPaymentStatusLabel(status) {
  return PAYMENT_STATUS_LABELS[status] || status || "-";
}

// "฿500" ตามภาพ
export function formatBookingAmount(amount) {
  const text = formatPrice(amount);
  return text === "-" ? text : `฿${text}`;
}
