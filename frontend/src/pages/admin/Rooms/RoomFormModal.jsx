import { useEffect, useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { createRoom, updateRoom, uploadRoomImage } from "../../../api/adminApi";
import { IconClose, IconUpload } from "../../../components/icons/index";
import { validateImageFile } from "../../../utils/branchEdit";
import {
  STAY_TYPE_OPTIONS,
  buildingOptions,
  roomToForm,
  parseRoomForm,
  buildCreateRoomPayload,
  buildSaveRoomPayload,
} from "../../../utils/roomAdmin";
import "../../superadmin/Staff/StaffModal.css";
import "./RoomFormModal.css";

function humanError(err, fallback) {
  if (err?.status === 404) return "ไม่พบห้องนี้ อาจถูกลบไปแล้วหรือไม่ได้อยู่ในสาขาของคุณ";
  return err?.message || fallback;
}

// modal เพิ่ม/แก้ไขห้อง (prototype ภาพ 63/64 — โครงเดียวกัน ต่างแค่หัวข้อกับค่าที่เติมไว้) FE-66…FE-68
// ช่องที่เพิ่มจากภาพ (docs/task/frontend/13-admin-rooms.md):
//   - "ประเภทการเข้าพัก" (Gap 1) — backend บังคับ stay_type ถ้าไม่มีช่องนี้เพิ่มห้องไม่ได้เลย
//   - "ประเภทห้อง" ไม่บังคับ (Gap 2) — เฉพาะประเภทของสาขาตัวเอง
export function RoomFormModal({ room, branch, branchName, roomTypes, onClose, onSaved }) {
  const isEdit = Boolean(room);
  const boxRef = useRef(null);
  const fileRef = useRef(null);
  const busyRef = useRef(false);
  const [form, setForm] = useState(() => roomToForm(room, branch));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ค่าน้ำ/ไฟของฟอร์มเพิ่มมาจากสาขา — ถ้าสาขาโหลดเสร็จหลังเปิด modal ให้เติมตอนนั้น (เฉพาะช่องที่ยังว่าง)
  useEffect(() => {
    if (isEdit || !branch) return;
    setForm((f) => ({
      ...f,
      water_rate: f.water_rate || String(branch.water_rate ?? ""),
      electric_rate: f.electric_rate || String(branch.electric_rate ?? ""),
    }));
  }, [branch, isEdit]);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const safeClose = () => {
    if (!busyRef.current) onClose();
  };
  useClickOutside(boxRef, safeClose, true);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  }

  function pickFile(list) {
    const f = list?.[0];
    if (!f) return;
    const err = validateImageFile(f);
    setFieldErrors((e) => ({ ...e, image: err || undefined }));
    if (!err) setFile(f);
  }

  // ประเภทห้องเดิมที่ไม่อยู่ในรายการของสาขา (เช่นข้อมูลเก่า) ต้องยังเลือกค้างไว้ได้ ไม่ให้หายตอนบันทึก
  const typeOptions = [...roomTypes];
  if (room?.room_type_id && !typeOptions.some((t) => t.id === room.room_type_id)) {
    typeOptions.push({ id: room.room_type_id, name: room.room_type_name || room.room_type_id });
  }
  const stayTypeChanged = isEdit && form.stay_type !== room.stay_type;

  async function handleSubmit(e) {
    e.preventDefault();
    if (busyRef.current) return;
    const { values, errors } = parseRoomForm(form);
    if (fieldErrors.image) errors.image = fieldErrors.image;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    busyRef.current = true;
    setSubmitting(true);
    setFormError("");
    let saved;
    try {
      const res = isEdit
        ? await updateRoom(room.id, buildSaveRoomPayload(room, values))
        : await createRoom(buildCreateRoomPayload(values));
      saved = res.data;
    } catch (err) {
      if (err?.status === 422 && err.fields) setFieldErrors(err.fields);
      setFormError(humanError(err, "บันทึกห้องไม่สำเร็จ กรุณาลองใหม่"));
      busyRef.current = false;
      setSubmitting(false);
      return;
    }

    const doneText = isEdit ? `บันทึกห้อง ${saved.room_number} แล้ว` : `เพิ่มห้อง ${saved.room_number} แล้ว`;
    if (file) {
      try {
        await uploadRoomImage(saved.id, file);
      } catch (err) {
        // ห้องถูกบันทึกไปแล้ว — บอกตรง ๆ และปิด modal ไม่ให้กดบันทึกซ้ำจนเจอ 422 เลขห้องซ้ำ (Gap 6)
        busyRef.current = false;
        onSaved(`${doneText} แต่อัปโหลดรูปไม่สำเร็จ: ${humanError(err, "กรุณาลองอัปโหลดใหม่จากปุ่มแก้ไข")}`, "warning");
        return;
      }
    }
    busyRef.current = false;
    onSaved(doneText, "success");
  }

  const fieldError = (key) => fieldErrors[key] && <span className="staff-field__error">{fieldErrors[key]}</span>;

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label={isEdit ? "แก้ไขห้อง" : "เพิ่มห้องพัก"}>
      <div className="staff-modal__box room-modal" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={safeClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <h2>{isEdit ? `แก้ไขห้อง ${room.room_number}` : "เพิ่มห้องพัก"}</h2>

        {formError && (
          <p className="staff-modal__banner" role="alert">
            {formError}
          </p>
        )}

        <form className="room-modal__form" onSubmit={handleSubmit} noValidate>
          {/* หัว/ปุ่มอยู่กับที่ เลื่อนเฉพาะช่องกรอก — scrollbar ไม่ไปตัดมุมโค้งของกล่อง (แบบเดียวกับ BranchModal) */}
          <div className="room-modal__body">
            <div className="room-form__grid">
              <label className="staff-field">
                <span className="staff-field__label">สาขา</span>
                <input value={branchName || "-"} disabled readOnly />
              </label>
              <label className="staff-field">
                <span className="staff-field__label">อาคาร</span>
                <select className="room-form__select" value={form.building} onChange={(e) => update("building", e.target.value)} disabled={submitting}>
                  {buildingOptions(branch?.building_count, room?.building).map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {fieldError("building")}
              </label>

              <label className="staff-field">
                <span className="staff-field__label">เลขห้อง</span>
                <input value={form.room_number} onChange={(e) => update("room_number", e.target.value)} maxLength={20} disabled={submitting} />
                {fieldError("room_number")}
              </label>
              <label className="staff-field">
                <span className="staff-field__label">ชั้น</span>
                <input type="number" min={1} step={1} inputMode="numeric" value={form.floor} onChange={(e) => update("floor", e.target.value)} disabled={submitting} />
                {branch?.floor_count ? <span className="staff-field__hint">อาคารของสาขานี้สูง {branch.floor_count} ชั้น</span> : null}
                {fieldError("floor")}
              </label>

              <label className="staff-field">
                <span className="staff-field__label">ราคา (บาท)</span>
                <input inputMode="decimal" value={form.price} onChange={(e) => update("price", e.target.value)} disabled={submitting} />
                {fieldError("price")}
              </label>
              {/* map ตามชื่อ field — ภาพใส่ค่าน้ำ 7 / ค่าไฟ 17 สลับกับข้อมูลจริง (Gap 4) */}
              <label className="staff-field">
                <span className="staff-field__label">ค่าน้ำ (บาท/หน่วย)</span>
                <input inputMode="decimal" value={form.water_rate} onChange={(e) => update("water_rate", e.target.value)} disabled={submitting} />
                {fieldError("water_rate")}
              </label>

              <label className="staff-field">
                <span className="staff-field__label">ค่าไฟ (บาท/หน่วย)</span>
                <input inputMode="decimal" value={form.electric_rate} onChange={(e) => update("electric_rate", e.target.value)} disabled={submitting} />
                {fieldError("electric_rate")}
              </label>
              <label className="staff-field">
                <span className="staff-field__label">ประเภทการเข้าพัก</span>
                <select className="room-form__select" value={form.stay_type} onChange={(e) => update("stay_type", e.target.value)} disabled={submitting}>
                  <option value="">เลือกประเภท</option>
                  {STAY_TYPE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                {stayTypeChanged && (
                  <span className="room-form__warn">ระบบไม่ได้ตรวจใบจองที่ค้างอยู่ของห้องนี้ให้ กรุณาตรวจสอบก่อนเปลี่ยนประเภท</span>
                )}
                {fieldError("stay_type")}
              </label>

              <label className="staff-field">
                <span className="staff-field__label">ประเภทห้อง (ไม่บังคับ)</span>
                <select className="room-form__select" value={form.room_type_id} onChange={(e) => update("room_type_id", e.target.value)} disabled={submitting}>
                  <option value="">ไม่ระบุ</option>
                  {typeOptions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                {fieldError("room_type_id")}
              </label>
            </div>

            <label className="staff-field room-form__full">
              <span className="staff-field__label">รายละเอียดเพิ่มเติม</span>
              <textarea className="room-form__textarea" rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} disabled={submitting} />
              {fieldError("description")}
            </label>

            <div className="staff-field room-form__full">
              <span className="staff-field__label">รูปภาพห้อง</span>
              {(preview || room?.image_url) && (
                <div className="room-form__preview">
                  <img src={preview || room.image_url} alt={preview ? "รูปที่เลือกไว้" : `รูปปัจจุบันของห้อง ${room?.room_number}`} />
                  <small>{preview ? `รูปใหม่: ${file.name} (จะอัปโหลดเมื่อกดบันทึก)` : "รูปปัจจุบัน — เลือกรูปใหม่เพื่อแทนที่"}</small>
                </div>
              )}
              <button
                type="button"
                className="room-form__dropzone"
                disabled={submitting}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!submitting) pickFile(e.dataTransfer.files);
                }}
              >
                <IconUpload width={24} height={24} />
                <strong>คลิกเพื่ออัปโหลดตัวอย่างห้องพัก</strong>
                {/* ภาพเขียน JPG, PNG แต่ backend รับ WEBP ด้วย (Gap 6) */}
                <small>รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 5MB</small>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  pickFile(e.target.files);
                  e.target.value = "";
                }}
              />
              {fieldError("image")}
            </div>
          </div>

          <div className="staff-modal__actions">
            <button type="button" className="btn room-form__cancel" onClick={safeClose} disabled={submitting}>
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
