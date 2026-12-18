import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePassword } from "../../api/meApi";
import { ApiError } from "../../api/client";
import { clearTokens } from "../../utils/authStorage";
import { apiErrorText } from "../../utils/apiErrorText";
import { AuthInput } from "../auth/AuthInput";
import { IconLockClosed } from "../icons/index";
import { validatePasswordChange } from "./profileValidation";
import "./ProfileForms.css";

const EMPTY = { current_password: "", new_password: "", confirm_password: "" };

// แท็บเปลี่ยนรหัสผ่าน (ภาพ 26, FE-84)
// - เพิ่มช่อง "รหัสผ่านปัจจุบัน" เพราะ backend บังคับ (Gap 3) · คำแนะนำใช้กฎจริงของ backend (Gap 4)
// - สำเร็จ: backend เพิกถอน refresh token ทุกใบ → ออกจากระบบทันทีแล้วพาไป login พร้อมข้อความ (Gap 5)
// - loginPath: สมาชิก /login · ผู้ดูแล /admin/login (FE-104)
// - currentPasswordHint: ข้อความใต้ช่องรหัสปัจจุบัน (โหมดบังคับเปลี่ยนรหัสของผู้ดูแล FE-109)
export function ChangePasswordForm({ loginPath = "/login", currentPasswordHint }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(EMPTY);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(key, value) {
    setValues((v) => ({ ...v, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    const errors = validatePasswordChange(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setFormError("");
    setSubmitting(true);
    try {
      const res = await changePassword(values);
      const notice = res?.data?.message || "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว กรุณาเข้าสู่ระบบใหม่";
      // navigate ก่อน clearTokens ใน tick เดียวกัน (React batch) — ไม่งั้น RequireRole จะพาไป /login เองโดยไม่มีข้อความ
      navigate(loginPath, { replace: true, state: { notice } });
      clearTokens();
    } catch (err) {
      if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
        setFormError("");
      } else {
        setFormError(apiErrorText(err, {}, "เปลี่ยนรหัสผ่านไม่สำเร็จ กรุณาลองใหม่"));
      }
      setSubmitting(false);
    }
  }

  return (
    <form className="profile-panel profile-form" onSubmit={handleSubmit} noValidate>
      <div className="profile-form__heading">
        <h2>เปลี่ยนรหัสผ่าน</h2>
        <p>เพื่อความปลอดภัย กรุณาเลือกรหัสผ่านที่คาดเดายาก</p>
      </div>

      <AuthInput
        label="รหัสผ่านปัจจุบัน"
        type="password"
        icon={<IconLockClosed width={18} height={18} />}
        placeholder="รหัสผ่านที่ใช้อยู่ตอนนี้"
        autoComplete="current-password"
        value={values.current_password}
        onChange={(e) => updateField("current_password", e.target.value)}
        error={fieldErrors.current_password}
      />
      {currentPasswordHint && <p className="profile-form__note">{currentPasswordHint}</p>}
      {/* backend c2f2b63: ผิดครบ 5 ครั้งใน 15 นาที → เพิกถอนทุก session + ครั้งถัดไปได้ 429 (ข้อความไทยจาก backend แสดงผ่าน formError)
          ครั้งที่ 5 ยังตอบ 422 แบบผิดธรรมดา หน้าเว็บแยกไม่ออก จึงบอกล่วงหน้าไว้ตรงนี้ ไม่งั้นผู้ใช้จะโดนเด้งออกเองโดยไม่รู้สาเหตุ */}
      <p className="profile-form__note">
        หากกรอกรหัสผ่านปัจจุบันผิด 5 ครั้งภายใน 15 นาที ระบบจะออกจากระบบทุกอุปกรณ์และพักการเปลี่ยนรหัสผ่านชั่วคราว
      </p>
      <AuthInput
        label="รหัสผ่านใหม่"
        type="password"
        icon={<IconLockClosed width={18} height={18} />}
        placeholder="อย่างน้อย 8 ตัวอักษร"
        autoComplete="new-password"
        value={values.new_password}
        onChange={(e) => updateField("new_password", e.target.value)}
        error={fieldErrors.new_password}
      />
      <AuthInput
        label="ยืนยันรหัสผ่านใหม่"
        type="password"
        icon={<IconLockClosed width={18} height={18} />}
        placeholder="••••••••"
        autoComplete="new-password"
        value={values.confirm_password}
        onChange={(e) => updateField("confirm_password", e.target.value)}
        error={fieldErrors.confirm_password}
      />

      <div className="profile-form__hint">
        <p>รหัสผ่านที่ดีควร:</p>
        <ul>
          <li>มีความยาวอย่างน้อย 8 ตัวอักษร</li>
          <li>มีทั้งตัวอักษรและตัวเลข</li>
          <li>ไม่ซ้ำกับรหัสผ่านเดิม</li>
        </ul>
      </div>

      {/* FE-107: บอกผลข้างเคียงก่อนกด — backend เพิกถอน refresh token ทุกใบเมื่อเปลี่ยนสำเร็จ */}
      <p className="profile-form__warning">
        เมื่อเปลี่ยนรหัสผ่านแล้ว ระบบจะออกจากระบบในทุกอุปกรณ์ รวมถึงเครื่องนี้ กรุณาเข้าสู่ระบบใหม่ด้วยรหัสผ่านใหม่
      </p>

      {formError && (
        <p className="profile-form__banner profile-form__banner--error" role="alert">
          {formError}
        </p>
      )}

      <div className="profile-form__actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "กำลังเปลี่ยนรหัสผ่าน..." : "เปลี่ยนรหัสผ่าน"}
        </button>
      </div>
    </form>
  );
}
