import { useRef } from "react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { IconClose } from "../../components/icons/index";
import "./LogoutConfirmModal.css";

// ยืนยันออกจากระบบ (prototype หน้า 17 ภาพ 24: "กดยืนยัน / เพื่อออกจากระบบ" + ยกเลิก / ยืนยัน)
export function LogoutConfirmModal({ onCancel, onConfirm }) {
  const boxRef = useRef(null);
  useClickOutside(boxRef, onCancel, true);

  return (
    <div className="logout-modal__backdrop" role="dialog" aria-modal="true" aria-label="ยืนยันออกจากระบบ">
      <div className="logout-modal" ref={boxRef}>
        <button type="button" className="logout-modal__close" onClick={onCancel} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <h2>กดยืนยัน</h2>
        <p>เพื่อออกจากระบบ</p>
        <div className="logout-modal__actions">
          <button type="button" className="btn logout-modal__cancel" onClick={onCancel}>
            ยกเลิก
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            ยืนยัน
          </button>
        </div>
      </div>
    </div>
  );
}
