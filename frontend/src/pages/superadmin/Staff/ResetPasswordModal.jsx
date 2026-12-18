import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { updateStaff } from "../../../api/superadminApi";
import { AuthInput } from "../../../components/auth/AuthInput";
import { IconClose, IconLockClosed } from "../../../components/icons/index";
import { generatePassword, resetPasswordBody, validateResetPassword } from "./resetPassword";
import "./StaffModal.css";

const EMPTY = { password: "", confirm_password: "" };

// ตั้งรหัสผ่านใหม่ให้ผู้ดูแล (FE-111, AC-39 ครึ่ง "ตั้งรหัสใหม่") — ไม่มีใน prototype จึงใช้โครง modal เดิมของหน้านี้
// backend: ตั้งรหัสใหม่ + must_change_password = true + เพิกถอน refresh token ทุกใบ
// → คนที่ถูกรีเซ็ตออกจากระบบทุกอุปกรณ์ และถูกบังคับเปลี่ยนรหัสเมื่อเข้าครั้งถัดไป (FE-108/FE-109)
export function ResetPasswordModal({ open, staff, onClose, onDone }) {
  const boxRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [generated, setGenerated] = useState("");
  const [copied, setCopied] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useClickOutside(boxRef, () => !submitting && onClose(), open);

  if (!open || !staff) return null;

  const fullName = `${staff.first_name} ${staff.last_name}`;
  // แสดงรหัสที่สุ่มไว้เฉพาะตอนที่ช่องยังเป็นรหัสนั้นอยู่ (พิมพ์ทับแล้วก็ซ่อน)
  const showGenerated = generated && form.password === generated;

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
    setCopied("");
  }

  function handleGenerate() {
    const pw = generatePassword();
    setGenerated(pw);
    setForm({ password: pw, confirm_password: pw });
    setFieldErrors({});
    setCopied("");
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generated);
      setCopied("คัดลอกแล้ว");
    } catch {
      setCopied("คัดลอกไม่สำเร็จ กรุณาคัดลอกด้วยตนเอง");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateResetPassword(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setFormError("");
    setSubmitting(true);
    try {
      await updateStaff(staff.id, resetPasswordBody(staff, form.password));
      onDone(staff);
    } catch (err) {
      if (err.fields?.password) setFieldErrors({ password: err.fields.password });
      else setFormError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label="รีเซ็ตรหัสผ่าน">
      <div className="staff-modal__box staff-modal__box--sm" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={onClose} aria-label="ปิด" disabled={submitting}>
          <IconClose width={20} height={20} />
        </button>

        <h2>รีเซ็ตรหัสผ่าน</h2>
        <p className="staff-modal__note">
          ตั้งรหัสผ่านใหม่ให้ <strong>{fullName}</strong> ({staff.email})
        </p>

        {formError && (
          <p className="staff-modal__banner" role="alert">
            {formError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="staff-reset">
          <AuthInput
            label="รหัสผ่านใหม่"
            type="password"
            icon={<IconLockClosed width={18} height={18} />}
            placeholder="อย่างน้อย 8 ตัวอักษร มีตัวอักษรและตัวเลข"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            error={fieldErrors.password}
            disabled={submitting}
          />
          <AuthInput
            label="ยืนยันรหัสผ่านใหม่"
            type="password"
            icon={<IconLockClosed width={18} height={18} />}
            placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
            autoComplete="new-password"
            value={form.confirm_password}
            onChange={(e) => updateField("confirm_password", e.target.value)}
            error={fieldErrors.confirm_password}
            disabled={submitting}
          />

          <div className="staff-reset__tools">
            <button type="button" className="btn btn-outline" onClick={handleGenerate} disabled={submitting}>
              สุ่มรหัส
            </button>
            {showGenerated && (
              <>
                <code className="staff-reset__generated" aria-label="รหัสที่สุ่มได้">
                  {generated}
                </code>
                <button type="button" className="staff-table__edit" onClick={handleCopy} disabled={submitting}>
                  คัดลอก
                </button>
              </>
            )}
          </div>
          {copied && showGenerated && (
            <p className="staff-field__hint" role="status">
              {copied}
            </p>
          )}

          <p className="staff-modal__warn">
            {fullName} จะถูกออกจากระบบทุกอุปกรณ์ และต้องตั้งรหัสใหม่เมื่อเข้าสู่ระบบครั้งถัดไป
          </p>

          <div className="staff-modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
              ยกเลิก
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "กำลังบันทึก..." : "ตั้งรหัสผ่านใหม่"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
