// บัญชีรับโอนสำหรับหน้าชำระเงิน (prototype ภาพ 40/44) — backend ยังไม่มี field นี้ (docs/task/frontend/18-member-booking-payment.md Gap 6)
// ตั้งค่าใน frontend/.env: REACT_APP_BANK_NAME, REACT_APP_BANK_ACCOUNT_NO, REACT_APP_BANK_ACCOUNT_NAME
// ห้ามใส่เลขบัญชีตัวอย่างจากภาพเป็นค่า default — ถ้าเลขผิด เงินลูกค้าจะโอนไปผิดที่
// ตั้งไม่ครบ → คืน null แล้วหน้าชำระเงินจะบอกให้ติดต่อสาขาแทน
export function getPaymentAccount(env = process.env) {
  const bank = (env.REACT_APP_BANK_NAME || "").trim();
  const number = (env.REACT_APP_BANK_ACCOUNT_NO || "").trim();
  const name = (env.REACT_APP_BANK_ACCOUNT_NAME || "").trim();
  if (!bank || !number || !name) return null;
  return { bank, number, name };
}
