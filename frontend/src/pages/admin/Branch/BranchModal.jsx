import { useRef } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { IconClose } from "../../../components/icons/index";
import "../../superadmin/Staff/StaffModal.css";

// กรอบ modal ของภาพ 66–68 — ปุ่ม ✕/ยกเลิก/คลิกข้างนอก/Esc ใช้ทางเดียวกัน:
// ระหว่างบันทึกปิดไม่ได้ · มีการแก้ค้างต้อง confirm ก่อนทิ้ง (Gap 3)
// size: undefined = 720px (สถานที่ใกล้เคียง ภาพ 68) · "lg" = 900px (รายละเอียด 3 คอลัมน์ให้พอดีจอโดยไม่ต้องเลื่อน)
export function BranchModal({ title, subtitle, headerAction, dirty, busy, error, onClose, onSave, saveDisabled, children, size }) {
  const boxRef = useRef(null);

  function requestClose() {
    if (busy) return;
    if (dirty && !window.confirm("ยกเลิกการแก้ไขที่ยังไม่ได้บันทึกใช่หรือไม่?")) return;
    onClose();
  }
  useClickOutside(boxRef, requestClose, true);

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label={title}>
      {/* หัว/ท้ายอยู่กับที่ เลื่อนเฉพาะเนื้อหาตรงกลาง (และเลื่อนเฉพาะตอนจอเตี้ยจริง ๆ) — scrollbar จะไม่ไปตัดมุมโค้งของกล่อง */}
      <div className={`staff-modal__box abr-modal ${size ? `abr-modal--${size}` : ""}`} ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={requestClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <div className="abr-modal__head">
          <h2>{title}</h2>
          {(subtitle || headerAction) && (
            <div className="abr-modal__sub">
              {subtitle && <h3>{subtitle}</h3>}
              {headerAction}
            </div>
          )}
          {error && (
            <p className="staff-modal__banner" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="abr-modal__body">{children}</div>
        <div className="staff-modal__actions abr-modal__foot">
          <button type="button" className="btn bedit-btn-muted" onClick={requestClose} disabled={busy}>
            ยกเลิก
          </button>
          <button type="button" className="btn btn-primary" onClick={onSave} disabled={busy || saveDisabled}>
            {busy ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ข้อความ error ภาษาคน — 404 ของสาขาไม่มี message เฉพาะ ส่วนอื่น backend ส่งข้อความไทยมาแล้ว
export function branchErrorText(err, fallback) {
  if (err?.status === 404) return "ไม่พบข้อมูลที่ต้องการ อาจถูกลบไปแล้วหรือไม่ได้อยู่ในสาขาของคุณ";
  return err?.message || fallback;
}
