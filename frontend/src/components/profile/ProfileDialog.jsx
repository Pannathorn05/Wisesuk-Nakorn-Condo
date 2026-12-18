import { useRef } from "react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { IconClose } from "../icons/index";
import "./ProfileDialog.css";

// หน้าต่างยืนยันของหน้าข้อมูลส่วนตัว (ตัวอย่างรูปโปรไฟล์ FE-105 · ยืนยันแก้ข้อมูล FE-106)
// พื้นหลังเบลอ กล่องมุมโค้ง เหมือน modal ของหน้าจอง · busy = กำลังส่ง ปิดไม่ได้ (✕ / Esc / คลิกพื้นหลัง)
// error แสดงในหน้าต่าง กดยืนยันซ้ำเพื่อลองใหม่ได้
export function ProfileDialog({ title, text, busy, error, confirmLabel, busyLabel, onConfirm, onCancel, children }) {
  const boxRef = useRef(null);
  useClickOutside(boxRef, onCancel, !busy);

  return (
    <div className="profile-dialog__backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="profile-dialog" ref={boxRef}>
        <button type="button" className="profile-dialog__close" onClick={onCancel} aria-label="ปิด" disabled={busy}>
          <IconClose width={20} height={20} />
        </button>
        <h2>{title}</h2>
        {text && <p className="profile-dialog__text">{text}</p>}

        {children}

        {error && (
          <p className="profile-dialog__error" role="alert">
            {error}
          </p>
        )}

        <div className="profile-dialog__actions">
          <button type="button" className="btn profile-dialog__secondary" onClick={onCancel} disabled={busy}>
            ยกเลิก
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
