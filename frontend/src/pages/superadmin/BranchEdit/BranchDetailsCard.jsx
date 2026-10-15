import { DETAIL_FIELDS, branchToDetailsForm, branchDetailItems } from "../../../utils/branchEdit";
import { EditCard } from "./EditCard";

// การ์ด "รายละเอียดสาขา" — FE-42 · บันทึกจริงอยู่ที่ปุ่ม "บันทึก" ท้ายหน้า (BranchEditPage)
export function BranchDetailsCard({ branch, draft, onDraftChange, fieldErrors, error, disabled }) {
  const editing = Boolean(draft);

  function toggle() {
    onDraftChange(editing ? null : branchToDetailsForm(branch));
  }

  return (
    <EditCard title="รายละเอียดสาขา" editing={editing} onToggle={toggle} disabled={disabled} error={error}>
      {!editing ? (
        <div className="bedit-grid">
          {branchDetailItems(branch).map(([label, value]) => (
            <div className="bedit-field" key={label}>
              <span className="bedit-field__label">{label}</span>
              <div className="bedit-field__value">{value}</div>
            </div>
          ))}
          <div className="bedit-field bedit-field--full">
            <span className="bedit-field__label">ที่อยู่</span>
            <div className="bedit-field__value bedit-field__value--multi">{branch.address || "-"}</div>
          </div>
        </div>
      ) : (
        <div className="bedit-grid">
          {DETAIL_FIELDS.map(({ key, label, type, optional }) => {
            const err = fieldErrors?.[key];
            const props = {
              id: `bedit-${key}`,
              value: draft[key],
              disabled,
              "aria-invalid": Boolean(err),
              onChange: (e) => onDraftChange({ ...draft, [key]: e.target.value }),
            };
            return (
              <label className={`bedit-field ${type === "textarea" ? "bedit-field--full" : ""}`} key={key} htmlFor={props.id}>
                <span className="bedit-field__label">{label}</span>
                {type === "textarea" ? (
                  <textarea rows={3} {...props} />
                ) : (
                  <input
                    type="text"
                    inputMode={type === "number" || type === "integer" ? "decimal" : undefined}
                    placeholder={optional ? "เว้นว่าง = ไม่มี" : undefined}
                    {...props}
                  />
                )}
                {err && <span className="bedit-field__error">{err}</span>}
              </label>
            );
          })}
        </div>
      )}
    </EditCard>
  );
}
