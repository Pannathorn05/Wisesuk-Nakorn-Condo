import { useId } from "react";
import "./AuthInput.css";

// dropdown หน้าตาเดียวกับ AuthInput (ใช้ class ชุดเดียวกัน) — ตอนนี้ใช้กับคำนำหน้าชื่อ
// readOnly: <select> ไม่มี readOnly จริง จึงใช้ disabled แทน (ค่ายังแสดงอยู่)
export function AuthSelect({ label, icon, options, placeholder, error, id, readOnly, ...selectProps }) {
  const autoId = useId();
  const selectId = id || autoId;

  return (
    <div className="auth-input">
      <label htmlFor={selectId}>{label}</label>
      <div className={`auth-input__field ${error ? "has-error" : ""}`}>
        {icon && <span className="auth-input__icon">{icon}</span>}
        <select id={selectId} disabled={readOnly || selectProps.disabled} {...selectProps}>
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      {error && <p className="auth-input__error">{error}</p>}
    </div>
  );
}
