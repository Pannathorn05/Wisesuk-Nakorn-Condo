import { useRef, useState } from "react";
import { updateBranch } from "../../../api/superadminApi";
import { DETAIL_FIELDS, branchToDetailsForm, parseDetailsForm, buildUpdateBranchPayload } from "../../../utils/branchEdit";
import { BranchModal, branchErrorText } from "./BranchModal";

// modal "แก้ไขรายละเอียดสาขา" (ภาพ 66) — FE-72
// ช่องชุดเดียวกับหน้าแก้ไขสาขาของ superadmin (DETAIL_FIELDS) และ PUT แทนที่ทั้งชุด
// → body สร้างด้วย buildUpdateBranchPayload (merge จาก Branch ล่าสุด) ช่องที่ไม่อยู่ในฟอร์ม (ชื่อ/พิกัด/contract_fee …) ไม่หาย
// branchId: admin = undefined → apiClient ตัด query ทิ้ง (ไม่ส่ง = สาขาตัวเอง) · superadmin = id ของสาขาที่แก้
export function DetailsModal({ branch, branchId, onClose, onSaved }) {
  const initial = useRef(branchToDetailsForm(branch));
  const busyRef = useRef(false);
  const [form, setForm] = useState(initial.current);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dirty = DETAIL_FIELDS.some(({ key }) => form[key] !== initial.current[key]);

  async function save() {
    if (busyRef.current) return;
    const { values, errors } = parseDetailsForm(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setError("กรุณาแก้ช่องที่ไม่ถูกต้อง");
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const res = await updateBranch(branchId, buildUpdateBranchPayload(branch, values));
      busyRef.current = false;
      onSaved(res.data, "บันทึกรายละเอียดสาขาแล้ว");
    } catch (err) {
      if (err?.fields) setFieldErrors(err.fields);
      setError(branchErrorText(err, "บันทึกไม่สำเร็จ กรุณาลองใหม่"));
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <BranchModal title="แก้ไขรายละเอียดสาขา" dirty={dirty} busy={busy} error={error} onClose={onClose} onSave={save} size="lg">
      <div className="bedit-grid abr-form-grid">
        {DETAIL_FIELDS.map(({ key, label, type, optional }) => {
          const err = fieldErrors[key];
          const props = {
            id: `abr-${key}`,
            value: form[key],
            disabled: busy,
            "aria-invalid": Boolean(err),
            onChange: (e) => {
              const value = e.target.value;
              setForm((f) => ({ ...f, [key]: value }));
              setFieldErrors((fe) => ({ ...fe, [key]: undefined }));
            },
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
      {/* 422 ของช่องที่ไม่อยู่ในฟอร์ม (เช่น name จากข้อมูลเดิมที่ผิด) ไม่มีที่ให้แสดงใต้ช่อง — รวมไว้ตรงนี้ */}
      {Object.entries(fieldErrors)
        .filter(([k, v]) => v && !DETAIL_FIELDS.some((f) => f.key === k))
        .map(([k, v]) => (
          <p key={k} className="bedit-field__error">
            {k}: {v}
          </p>
        ))}
    </BranchModal>
  );
}
