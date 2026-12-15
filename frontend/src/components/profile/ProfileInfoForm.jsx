import { useState } from "react";
import { updateMe } from "../../api/meApi";
import { ApiError } from "../../api/client";
import { setTokens } from "../../utils/authStorage";
import { apiErrorText } from "../../utils/apiErrorText";
import { AuthInput } from "../auth/AuthInput";
import { AuthSelect } from "../auth/AuthSelect";
import { NAME_PREFIX_OPTIONS } from "../../utils/namePrefix";
import { IconUser, IconPhone, IconMail } from "../icons/index";
import { validateProfile, isProfileChanged, normalizeProfile } from "./profileValidation";
import { sanitizePhone, formatPhone, PHONE_INPUT_PROPS } from "../../utils/phone";
import "./ProfileForms.css";

function toValues(user, phoneLocked) {
  // เบอร์เดิมที่มี - หรือช่องว่าง (ข้อมูลก่อนมีกฎ 10 หลัก) แก้เป็นตัวเลขล้วน
  // เบอร์ล็อก (superadmin) เก็บค่าเดิมทุกตัวอักษร เพื่อส่งกลับไปให้ PUT /me โดยไม่เปลี่ยนเบอร์ในระบบ
  return {
    name_prefix: user?.name_prefix || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone: phoneLocked ? user?.phone || "" : sanitizePhone(user?.phone),
  };
}

// แท็บข้อมูลส่วนตัว (ภาพ 25, FE-83) — แสดงเฉพาะช่องที่ backend บันทึกได้จริง (Gap 1)
// เปิดมาเป็นโหมดดู → "แก้ไขข้อมูล" เปิดให้แก้ (ปุ่มกลายเป็น "ยกเลิก") → "บันทึกข้อมูล" ยิง PUT /me (Gap 6)
// ใช้ทั้ง /profile ของสมาชิกและหน้าโปรไฟล์ผู้ดูแล (FE-104)
// phoneLocked = ช่องเบอร์อ่านอย่างเดียวตลอด (superadmin ใช้เบอร์บริษัท 02-872-7800 ห้ามแก้)
export function ProfileInfoForm({ user, onSaved, phoneLocked = false }) {
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(() => toValues(user, phoneLocked));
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
    setValues(toValues(user, phoneLocked));
    setFieldErrors({});
    setFormError("");
    setEditing(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!editing || saving) return;
    const errors = validateProfile(values, { phoneLocked });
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
      setValues(toValues(saved, phoneLocked));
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
      <div className="profile-form__row profile-form__row--name">
        <AuthSelect
          label="คำนำหน้าชื่อ"
          placeholder={editing ? "เลือก" : "-"}
          options={NAME_PREFIX_OPTIONS}
          value={values.name_prefix}
          readOnly={readOnly}
          onChange={(e) => updateField("name_prefix", e.target.value)}
          error={fieldErrors.name_prefix}
        />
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

      {/* โหมดแก้ = ตัวเลขล้วนพิมพ์ง่าย · โหมดดู/ล็อก = จัดรูปแบบ 080-000-0001 เหมือนหน้าอื่น */}
      <AuthInput
        label="เบอร์โทรศัพท์"
        {...PHONE_INPUT_PROPS}
        {...(phoneLocked ? { maxLength: undefined } : {})}
        icon={<IconPhone width={18} height={18} />}
        autoComplete="tel"
        placeholder={editing && !phoneLocked ? "0800000000" : "-"}
        value={editing && !phoneLocked ? values.phone : formatPhone(values.phone)}
        readOnly={readOnly || phoneLocked}
        onChange={(e) => updateField("phone", sanitizePhone(e.target.value))}
        error={fieldErrors.phone}
      />
      {phoneLocked && <p className="profile-form__note">เบอร์ติดต่อของบริษัท ไม่สามารถแก้ไขได้</p>}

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
