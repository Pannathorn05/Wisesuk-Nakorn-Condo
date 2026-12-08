import { useState } from "react";
import { updateMe } from "../../../api/meApi";
import { ApiError } from "../../../api/client";
import { setTokens } from "../../../utils/authStorage";
import { apiErrorText } from "../../shared/utils/apiErrorText";
import { AuthInput } from "../../../components/auth/AuthInput";
import { AuthSelect } from "../../../components/auth/AuthSelect";
import { NAME_PREFIX_OPTIONS } from "../../../utils/namePrefix";
import { IconUser, IconPhone, IconMail } from "../../../components/icons/index";
import { validateProfile, isProfileChanged, normalizeProfile } from "../utils/profileValidation";
import { sanitizePhone, PHONE_INPUT_PROPS } from "../../../utils/phone";

function toValues(user) {
  // เบอร์เดิมที่มี - หรือช่องว่าง (ข้อมูลก่อนมีกฎ 10 หลัก) แสดงเป็นตัวเลขล้วน
  return {
    name_prefix: user?.name_prefix || "",
    first_name: user?.first_name || "", 
    last_name: user?.last_name || "",
    phone: sanitizePhone(user?.phone),
  };
}

// แท็บข้อมูลส่วนตัว (ภาพ 25, FE-83) — แสดงเฉพาะช่องที่ backend บันทึกได้จริง (Gap 1)
// เปิดมาเป็นโหมดดู → "แก้ไขข้อมูล" เปิดให้แก้ (ปุ่มกลายเป็น "ยกเลิก") → "บันทึกข้อมูล" ยิง PUT /me (Gap 6)
export function ProfileInfoForm({ user, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(() => toValues(user));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const changed = isProfileChanged(user, values);

  function updateField(key, value) {
    setValues((v) => ({ ...v, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
    setSuccess("");
  }

  function startEdit() {
    setEditing(true);
    setSuccess("");
  }

  function cancelEdit() {
    setValues(toValues(user));
    setFieldErrors({});
    setFormError("");
    setEditing(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!editing || saving) return;
    const errors = validateProfile(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setFormError("");
    setSaving(true);
    try {
      const res = await updateMe(normalizeProfile(values));
      const saved = res.data;
      // อัปเดต user ใน authStorage (คง store เดิมของ "จดจำฉัน") → ชื่อบน Header เปลี่ยนทันที (Gap 11)
      setTokens({ user: saved });
      onSaved(saved);
      setValues(toValues(saved));
      setEditing(false);
      setSuccess("บันทึกข้อมูลเรียบร้อยแล้ว");
    } catch (err) {
      if (err instanceof ApiError && err.fields) setFieldErrors(err.fields);
      setFormError(
        err instanceof ApiError && err.fields ? "กรุณาตรวจสอบข้อมูลที่กรอก" : apiErrorText(err, {}, "บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่")
      );
    } finally {
      setSaving(false);
    }
  }

  const readOnly = !editing || saving;

  return (
    <form className="profile-panel profile-form" onSubmit={handleSubmit} noValidate>
      {/* บัญชีเดิม / Google / Facebook ยังไม่มีคำนำหน้า → เลือกได้ที่นี่ (AC-29) · ยังไม่เลือกก็บันทึกได้ */}
      <AuthSelect
        label="คำนำหน้าชื่อ"
        icon={<IconUser width={18} height={18} />}
        placeholder={editing ? "เลือกคำนำหน้าชื่อ" : "-"}
        options={NAME_PREFIX_OPTIONS}
        value={values.name_prefix}
        readOnly={readOnly}
        onChange={(e) => updateField("name_prefix", e.target.value)}
        error={fieldErrors.name_prefix}
      />

      <div className="profile-form__row">
        <AuthInput
          label="ชื่อ"
          icon={<IconUser width={18} height={18} />}
          autoComplete="given-name"
          value={values.first_name}
          readOnly={readOnly}
          onChange={(e) => updateField("first_name", e.target.value)}
          error={fieldErrors.first_name}
        />
        <AuthInput
          label="นามสกุล"
          icon={<IconUser width={18} height={18} />}
          autoComplete="family-name"
          value={values.last_name}
          readOnly={readOnly}
          onChange={(e) => updateField("last_name", e.target.value)}
          error={fieldErrors.last_name}
        />
      </div>

      <AuthInput
        label="เบอร์โทรศัพท์"
        {...PHONE_INPUT_PROPS}
        icon={<IconPhone width={18} height={18} />}
        autoComplete="tel"
        placeholder={editing ? "0800000000" : "-"}
        value={values.phone}
        readOnly={readOnly}
        onChange={(e) => updateField("phone", sanitizePhone(e.target.value))}
        error={fieldErrors.phone}
      />

      {/* อีเมลแก้ไม่ได้ — UpdateProfileRequest ไม่มี email (Gap 7) */}
      <AuthInput label="อีเมล" type="email" icon={<IconMail width={18} height={18} />} value={user?.email || ""} readOnly />

      {formError && (
        <p className="profile-form__banner profile-form__banner--error" role="alert">
          {formError}
        </p>
      )}
      {success && (
        <p className="profile-form__banner profile-form__banner--success" role="status">
          {success}
        </p>
      )}

      <div className="profile-form__actions">
        <button type="submit" className="btn btn-primary" disabled={!editing || !changed || saving}>
          {saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
        </button>
        <button
          type="button"
          className="btn profile-form__secondary"
          onClick={editing ? cancelEdit : startEdit}
          disabled={saving}
        >
          {editing ? "ยกเลิก" : "แก้ไขข้อมูล"}
        </button>
      </div>
    </form>
  );
}
