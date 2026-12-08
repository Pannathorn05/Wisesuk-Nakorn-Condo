// กฎของฟอร์มแจ้งชำระเงิน (docs/task/frontend/18-member-booking-payment.md Gap 8–10) — mirror SubmitPaymentForm
export const SLIP_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const SLIP_MAX_BYTES = 5 * 1024 * 1024; // MAX_UPLOAD_MB=5 ของ backend
const FUTURE_TOLERANCE_MS = 5 * 60 * 1000; // backend ยอมให้อนาคตได้ไม่เกิน 5 นาที

function pad(n) {
  return String(n).padStart(2, "0");
}

// ค่าตั้งต้น: วันนี้ + เวลาปัจจุบัน (เวลาเครื่อง) · จำนวนเงิน = ยอดที่ต้องชำระ
export function initialPaymentValues(totalAmount, now = new Date()) {
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    amount: totalAmount ? String(totalAmount) : "",
    slip: null,
  };
}

export function buildTransferredAt({ date, time }) {
  return `${date} ${time}`;
}

export function validateSlip(file) {
  if (!file) return "กรุณาแนบสลิปการโอนเงิน";
  if (!SLIP_TYPES.includes(file.type)) return "รองรับเฉพาะไฟล์ JPG, PNG หรือ WEBP";
  if (file.size > SLIP_MAX_BYTES) return "ไฟล์ต้องมีขนาดไม่เกิน 5MB";
  return "";
}

// คืน errors ที่คีย์ตรงหน้าฟอร์ม: date / time / amount / slip
export function validatePayment(values, now = new Date()) {
  const errors = {};
  if (!values.date) errors.date = "กรุณาเลือกวันที่โอนเงิน";
  if (!values.time) errors.time = "กรุณาระบุเวลาที่โอน";
  if (values.date && values.time) {
    const [y, m, d] = values.date.split("-").map(Number);
    const [hh, mm] = values.time.split(":").map(Number);
    const at = new Date(y, m - 1, d, hh, mm);
    if (Number.isNaN(at.getTime())) errors.date = "วันที่หรือเวลาไม่ถูกต้อง";
    else if (at.getTime() > now.getTime() + FUTURE_TOLERANCE_MS) errors.time = "วันเวลาที่โอนต้องไม่อยู่ในอนาคต";
  }
  const raw = String(values.amount ?? "").replace(/,/g, "").trim();
  const amount = Number(raw);
  if (!raw) errors.amount = "กรุณากรอกจำนวนเงิน";
  else if (!/^\d+(\.\d{1,2})?$/.test(raw) || !(amount > 0)) errors.amount = "จำนวนเงินต้องมากกว่า 0 (ทศนิยมไม่เกิน 2 ตำแหน่ง)";
  const slipError = validateSlip(values.slip);
  if (slipError) errors.slip = slipError;
  return errors;
}

export function parseAmount(value) {
  return Number(String(value ?? "").replace(/,/g, "").trim());
}

// error.fields จาก backend → คีย์ของฟอร์ม (transferred_at แสดงใต้ช่องวันที่)
export function mapPaymentFieldErrors(fields = {}) {
  const out = {};
  if (fields.amount) out.amount = fields.amount;
  if (fields.transferred_at) out.date = fields.transferred_at;
  if (fields.slip) out.slip = fields.slip;
  if (fields.note) out.note = fields.note;
  return out;
}
