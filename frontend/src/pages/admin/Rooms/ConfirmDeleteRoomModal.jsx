import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { deleteRoom } from "../../../api/adminApi";
import { IconClose } from "../../../components/icons/index";
import "../../superadmin/Staff/StaffModal.css";

// ยืนยันก่อนลบห้อง (FE-69, Gap 7) — prototype ไม่มีภาพ confirm แต่ผู้ดูแลกู้คืนเองไม่ได้
// backend เป็น soft delete ที่ไม่ตรวจใบจอง และเลขห้องที่ลบแล้วนำกลับมาใช้ไม่ได้ (ตรวจซ้ำรวมห้องที่ลบแล้ว) — บอกตามจริง
export function ConfirmDeleteRoomModal({ room, onClose, onDeleted }) {
  const boxRef = useRef(null);
  const busyRef = useRef(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const safeClose = () => {
    if (!busyRef.current) onClose();
  };
  useClickOutside(boxRef, safeClose, true);

  async function handleDelete() {
    if (busyRef.current) return;
    busyRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      await deleteRoom(room.id);
      busyRef.current = false;
      onDeleted();
    } catch (err) {
      setError(err?.status === 404 ? "ไม่พบห้องนี้ อาจถูกลบไปแล้วหรือไม่ได้อยู่ในสาขาของคุณ" : err?.message || "ลบห้องไม่สำเร็จ กรุณาลองใหม่");
      busyRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label="ยืนยันการลบห้อง">
      <div className="staff-modal__box staff-modal__box--sm" ref={boxRef}>
        <button type="button" className="staff-modal__close" onClick={safeClose} aria-label="ปิด">
          <IconClose width={20} height={20} />
        </button>
        <h2>ลบห้อง {room.room_number}</h2>
        <p className="staff-modal__note">
          ต้องการลบห้อง <strong>{room.room_number}</strong> ใช่หรือไม่? ห้องจะหายจากรายการและหน้าค้นหาห้องพักทันที
          ระบบไม่ได้ตรวจใบจองที่ค้างอยู่ของห้องนี้ให้ และ<strong>เลขห้อง {room.room_number} จะนำกลับมาใช้กับห้องใหม่ไม่ได้อีก</strong>
        </p>
        {error && (
          <p className="staff-modal__banner" role="alert">
            {error}
          </p>
        )}
        <div className="staff-modal__actions">
          <button type="button" className="btn btn-outline" onClick={safeClose} disabled={submitting}>
            ยกเลิก
          </button>
          <button type="button" className="btn btn-primary" onClick={handleDelete} disabled={submitting}>
            {submitting ? "กำลังลบ..." : "ลบห้อง"}
          </button>
        </div>
      </div>
    </div>
  );
}
