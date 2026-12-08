import { formatBaht } from "../utils/bookingForm";

// การ์ดฟอร์มด้านขวา: หัวการ์ดพื้นน้ำตาลเข้ม ตัวขาว (ภาพ 39–40)
export function BookingPanel({ icon, title, subtitle, children }) {
  return (
    <section className="bk-panel">
      <header className="bk-panel__head">
        <h2>
          {icon}
          {title}
        </h2>
        {subtitle && <p>{subtitle}</p>}
      </header>
      <div className="bk-panel__body">{children}</div>
    </section>
  );
}

// กล่อง "รายการ / ยอดที่ต้องชำระ" (ภาพ 39–40) · summary = { lines: [{ label, amount }], total }
export function BookingSummary({ summary, pendingText = "-" }) {
  return (
    <div className="bk-summary">
      <p className="bk-summary__title">รายการ</p>
      {summary.lines.map((l) => (
        <div className="bk-summary__line" key={l.label}>
          <span>{l.label}</span>
          <span>{l.amount === null ? "" : formatBaht(l.amount)}</span>
        </div>
      ))}
      <div className="bk-summary__total">
        <span>ยอดที่ต้องชำระ:</span>
        <strong>{summary.total === null ? pendingText : formatBaht(summary.total)}</strong>
      </div>
    </div>
  );
}

// ช่องฟอร์มแบบมี label + error (ใช้กับ dropdown/ปฏิทิน ที่ไม่ใช่ AuthInput)
export function BookingField({ label, error, children, className = "" }) {
  return (
    <div className={`bk-field ${error ? "has-error" : ""} ${className}`.trim()}>
      <span className="bk-field__label">{label}</span>
      {children}
      {error && <p className="bk-field__error">{error}</p>}
    </div>
  );
}

export const REFUND_WARNING = "โปรดอ่าน : หากชำระเงินแล้วจะไม่มีการคืนเงินทุกกรณี";
