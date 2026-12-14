import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { createStaff, updateStaff } from "../../../api/superadminApi";
import { IconClose } from "../../../components/icons/index";
import { NAME_PREFIX_OPTIONS, NAME_PREFIX_ERROR, isValidNamePrefix, namePrefixField } from "../../../utils/namePrefix";
import "./StaffModal.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// ตรงกับ backend จริง (internal/validate phoneRe) ไม่ใช่ ^[0-9]{9,10}$ ตาม openapi — เบอร์ที่มีขีด
// เช่น "02-872-7800" ของ superadmin ใน seed ต้องผ่าน ไม่งั้นแก้ไขบัญชีเดิมไม่ได้เลย (BUG-22)
const PHONE_RE = /^[0-9\-\s()+]{8,20}$/;

function initialForm(staff) {
  return {
    name_prefix: staff?.name_prefix || "",
    first_name: staff?.first_name || "",
    last_name: staff?.last_name || "",
    email: staff?.email || "",
    phone: staff?.phone || "",
    branch_id: staff?.branch_id || "",
  };
}

// modal เพิ่ม/แก้ไขผู้ดูแล (prototype ภาพ 54/55 — โครงเดียวกัน ต่างแค่หัวข้อกับค่าที่เติมไว้)
// FE-36 (เพิ่ม) + FE-37 (แก้ไข) ใช้ component เดียวกัน
//
// เรื่องสิทธิ์สาขา (ทีมเคาะแล้ว ดู docs/c.md ข้อ 5):
//   - superadmin = ทุกสาขาเสมอ → ซ่อนกล่องเลือกสาขา และ "ห้ามส่ง branch_id" ตามที่ spec กำหนด
//   - admin = เลือกได้สาขาเดียว (backend รับ branch_id เป็น string เดี่ยว และหนึ่งสาขามีผู้ดูแลได้คนเดียว)
//     ต่างจาก prototype ที่วาดเป็น checkbox หลายช่อง — adapt ตาม backend ตาม hard rule ข้อ 4
//
// เปลี่ยนผู้ดูแลสาขา (backend AC-53):
//   - เลือกสาขาที่มีคนดูแลอยู่ได้ → ส่ง replace_current_admin: true ให้ backend ปลดคนเดิมออกใน transaction เดียว
//   - แก้ไข admin เลือก "ไม่กำหนดสาขา" ได้ → ส่ง branch_id: null (ตอนเพิ่มใหม่ backend บังคับให้มีสาขา)
//   ทั้งสองกรณีคนที่หลุดจากสาขาจะถูกออกจากระบบทันที จึงต้อง confirm ก่อนบันทึก
export function StaffFormModal({ open, staff, branchOptions, onClose, onSaved }) {
  const boxRef = useRef(null);
  const [form, setForm] = useState(() => initialForm(staff));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useClickOutside(boxRef, onClose, open);

  if (!open) return null;

  const isEdit = Boolean(staff);
  const isSuperadminTarget = staff?.role === "superadmin";
  // ตอนเพิ่มใหม่ต้องมีสาขาเสมอ — "ไม่กำหนดสาขา" มีเฉพาะตอนแก้ไข admin
  const canUnassign = isEdit && !isSuperadminTarget;
  const selectedBranch = branchOptions.find((b) => b.id === form.branch_id);
  // คนที่จะถูกปลดออกเพราะเราเลือกสาขาของเขา (null = สาขาว่าง หรือเป็นสาขาเดิมของคนที่กำลังแก้)
  const replacing = selectedBranch?.takenBy || null;
  const unassigning = canUnassign && !form.branch_id && Boolean(staff.branch_id);
  const fullName = (u) => `${u.first_name} ${u.last_name}`;

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  }

  // mirror กฎของ backend ไว้ฝั่ง client เพื่อลด round-trip ที่ต้อง fail จริง
  function validate() {
    const errors = {};
    // ตอนเพิ่มบังคับ · ตอนแก้บัญชีเดิมที่ยังว่างอยู่ ปล่อยว่างได้ (ไม่ส่ง = คงค่าเดิม)
    if (!isEdit && !isValidNamePrefix(form.name_prefix)) errors.name_prefix = NAME_PREFIX_ERROR;
    if (!form.first_name.trim()) errors.first_name = "กรุณากรอกชื่อ";
    if (!form.last_name.trim()) errors.last_name = "กรุณากรอกนามสกุล";
    // เบอร์ของผู้ดูแลเว้นว่างได้ (backend: v.Phone(..., false)) — admin ใน seed ไม่มีเบอร์ทั้ง 3 คน
    const phone = form.phone.trim();
    if (phone && !PHONE_RE.test(phone)) errors.phone = "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง";
    if (!isEdit) {
      if (!form.email.trim()) errors.email = "กรุณากรอกอีเมล";
      else if (!EMAIL_RE.test(form.email.trim())) errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
    }
    if (!isSuperadminTarget && !canUnassign && !form.branch_id) errors.branch_id = "กรุณาเลือกสาขาที่รับผิดชอบ";
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (
      replacing &&
      !window.confirm(
        `สาขา ${selectedBranch.name} มี ${fullName(replacing)} ดูแลอยู่\n` +
          `เมื่อบันทึก ${fullName(replacing)} จะถูกปลดออกจากสาขาและออกจากระบบทันที ต้องการดำเนินการต่อหรือไม่?`
      )
    )
      return;
    if (
      unassigning &&
      !window.confirm(
        `${fullName(staff)} จะไม่มีสาขาที่ดูแลและใช้งานระบบไม่ได้จนกว่าจะกำหนดสาขาใหม่ ต้องการดำเนินการต่อหรือไม่?`
      )
    )
      return;

    setFormError("");
    setSubmitting(true);
    try {
      if (isEdit) {
        const body = {
          ...namePrefixField(form.name_prefix),
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
        };
        // ห้ามส่ง branch_id เมื่อเป้าหมายเป็น superadmin (spec กำหนดไว้ตรง ๆ)
        // admin: null = ปลดออกจากสาขา (ไม่ส่งเลยก็ถูกปลดเหมือนกัน จึงต้องส่งเสมอ)
        if (!isSuperadminTarget) body.branch_id = form.branch_id || null;
        if (replacing) body.replace_current_admin = true;
        await updateStaff(staff.id, body);
      } else {
        await createStaff({
          email: form.email.trim(),
          name_prefix: form.name_prefix,
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          branch_id: form.branch_id,
          ...(replacing ? { replace_current_admin: true } : {}),
        });
      }
      onSaved();
    } catch (err) {
      // 422 มาพร้อม error.fields (เช่น อีเมลซ้ำ / สาขามีผู้ดูแลแล้ว) โชว์ใต้ช่องนั้นตรง ๆ
      if (err.fields) setFieldErrors((prev) => ({ ...prev, ...err.fields }));
      else setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label={isEdit ? "แก้ไขผู้ดูแล" : "เพิ่มผู้ดูแลใหม่"}>
      <div className="staff-modal__box" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={onClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>

        <h2>{isEdit ? "แก้ไขผู้ดูแล" : "เพิ่มผู้ดูแลใหม่"}</h2>

        {formError && (
          <p className="staff-modal__banner" role="alert">
            {formError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <label className="staff-field">
            คำนำหน้าชื่อ
            <select value={form.name_prefix} onChange={(e) => updateField("name_prefix", e.target.value)}>
              <option value="" disabled>
                เลือกคำนำหน้าชื่อ
              </option>
              {NAME_PREFIX_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            {fieldErrors.name_prefix && <span className="staff-field__error">{fieldErrors.name_prefix}</span>}
          </label>

          <div className="staff-modal__row">
            <label className="staff-field">
              ชื่อ
              <input value={form.first_name} onChange={(e) => updateField("first_name", e.target.value)} />
              {fieldErrors.first_name && <span className="staff-field__error">{fieldErrors.first_name}</span>}
            </label>
            <label className="staff-field">
              นามสกุล
              <input value={form.last_name} onChange={(e) => updateField("last_name", e.target.value)} />
              {fieldErrors.last_name && <span className="staff-field__error">{fieldErrors.last_name}</span>}
            </label>
          </div>

          <div className="staff-modal__row">
            <label className="staff-field">
              อีเมล
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                disabled={isEdit}
                title={isEdit ? "แก้อีเมลของผู้ดูแลไม่ได้ (backend ไม่รับ field นี้ตอนแก้ไข)" : undefined}
              />
              {fieldErrors.email && <span className="staff-field__error">{fieldErrors.email}</span>}
            </label>
            <label className="staff-field">
              เบอร์โทรศัพท์
              <input type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />
              {fieldErrors.phone && <span className="staff-field__error">{fieldErrors.phone}</span>}
            </label>
          </div>

          {isSuperadminTarget ? (
            <p className="staff-modal__note">หัวหน้าผู้ดูแลระบบดูแลทุกสาขาอยู่แล้ว จึงไม่ต้องกำหนดสิทธิ์รายสาขา</p>
          ) : (
            <div className="staff-field">
              <span className="staff-field__label">สิทธิ์ดูแลสาขา</span>
              <div className="staff-branches">
                {branchOptions.length === 0 && <p className="staff-modal__note">ยังไม่มีสาขาในระบบ</p>}
                {branchOptions.map((b) => (
                  <label key={b.id} className="staff-branches__item">
                    <input
                      type="radio"
                      name="branch_id"
                      value={b.id}
                      checked={b.id === form.branch_id}
                      disabled={submitting}
                      onChange={() => updateField("branch_id", b.id)}
                    />
                    <span>{b.name}</span>
                    {b.takenBy && <small>— ดูแลโดย {fullName(b.takenBy)}</small>}
                  </label>
                ))}
                {canUnassign && (
                  <label className="staff-branches__item">
                    <input
                      type="radio"
                      name="branch_id"
                      value=""
                      checked={!form.branch_id}
                      disabled={submitting}
                      onChange={() => updateField("branch_id", "")}
                    />
                    <span>ไม่กำหนดสาขา</span>
                    <small>— ใช้งานระบบไม่ได้จนกว่าจะได้รับสาขา</small>
                  </label>
                )}
              </div>
              {/* prototype เขียนว่า "เลือกได้หลายสาขา" แต่ backend รับได้สาขาเดียวและหนึ่งสาขามีผู้ดูแล
                  ได้คนเดียว จึงต้องแก้ข้อความให้ตรงความจริง (ดู Gap ใน 08-superadmin-staff.md) */}
              <small className="staff-field__hint">
                เลือกได้สาขาเดียว — หนึ่งสาขามีผู้ดูแลได้คนเดียว และ Admin จะเข้าถึงเฉพาะสาขาที่ได้รับสิทธิ์
              </small>
              {replacing && (
                <p className="staff-modal__warn" role="status">
                  {fullName(replacing)} จะถูกปลดออกจากสาขา {selectedBranch.name} และออกจากระบบทันทีเมื่อบันทึก
                </p>
              )}
              {unassigning && (
                <p className="staff-modal__warn" role="status">
                  ผู้ดูแลคนนี้จะออกจากระบบทันที และเข้าใช้งานไม่ได้จนกว่าจะกำหนดสาขาใหม่
                </p>
              )}
              {fieldErrors.branch_id && <span className="staff-field__error">{fieldErrors.branch_id}</span>}
            </div>
          )}

          <div className="staff-modal__actions">
            <button type="button" className="btn btn-outline" onClick={onClose} disabled={submitting}>
              ยกเลิก
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "กำลังบันทึก..." : "บันทึก"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
