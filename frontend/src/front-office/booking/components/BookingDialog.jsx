import { useRef } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { IconClose } from "../../../components/icons/index";

// modal กลางจอพื้นหลังเบลอ (ภาพ 41–42, 45–46) — busy = ระหว่างส่ง ห้ามปิด (✕ / Esc / คลิกพื้นหลัง)
export function BookingDialog({ title, onClose, busy = false, children }) {
  const boxRef = useRef(null);
  useClickOutside(boxRef, onClose, !busy);

  return (
    <div className="bk-dialog__backdrop" role="dialog" aria-modal="true" aria-label={title}>
      <div className="bk-dialog" ref={boxRef}>
        <button type="button" className="bk-dialog__close" onClick={onClose} aria-label="ปิด" disabled={busy}>
          <IconClose width={20} height={20} />
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
