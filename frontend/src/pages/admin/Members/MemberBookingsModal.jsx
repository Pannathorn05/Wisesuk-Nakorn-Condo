import { useRef, useState } from "react";
import { useClickOutside } from "../../../hooks/useClickOutside";
import { useMemberBookings, useRoomLookup } from "../../../hooks/useAdminMembers";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconClose } from "../../../components/icons/index";
import { BookingCard } from "../../../components/booking/BookingCard";
import { SlipModal } from "../Bookings/SlipModal";
import "../../superadmin/Staff/StaffModal.css";
import "../Bookings/BookingModals.css";
import "./MemberBookingsModal.css";

const fullName = (first, last) => [first, last].filter(Boolean).join(" ") || "-";

// modal "ประวัติการจอง" ของสมาชิกรายคน (ภาพ 70) — FE-78/FE-79
// admin เห็นเฉพาะใบในสาขาตัวเอง → empty ต้องบอกชื่อสาขา ไม่ใช่ "ไม่มีข้อมูล" เฉย ๆ (Gap 6)
export function MemberBookingsModal({ member, branchName, onClose }) {
  const boxRef = useRef(null);
  const [slipBooking, setSlipBooking] = useState(null);
  const { items, loading, loadingMore, error, moreError, hasMore, retry, loadMore } = useMemberBookings(member.id);
  const rooms = useRoomLookup();

  // ระหว่างเปิดสลิปซ้อนอยู่ ห้ามให้คลิก/Esc ปิด modal ประวัติไปด้วย — ปิดสลิปแล้วกลับมาที่นี่ (FE-79)
  useClickOutside(boxRef, onClose, !slipBooking);

  let body;
  if (loading) {
    body = (
      <div className="mbk-list">
        {[1, 2].map((i) => (
          <Skeleton key={i} height="150px" radius="16px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดประวัติการจองไม่สำเร็จ"}</p>
        <button type="button" className="btn btn-outline" onClick={retry}>
          ลองใหม่
        </button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <div className="state-box">
        <p>ยังไม่มีประวัติการจองที่สาขา{branchName || "ของคุณ"}</p>
      </div>
    );
  } else {
    body = (
      <div className="mbk-list">
        {items.map((b) => (
          <BookingCard key={b.id} booking={b} room={rooms[b.room_id]} onSlip={setSlipBooking} />
        ))}
        {moreError && (
          <p className="staff-modal__banner" role="alert">
            {moreError.message || "โหลดเพิ่มไม่สำเร็จ"}
          </p>
        )}
        {hasMore && (
          <button type="button" className="btn btn-outline mbk-more" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? "กำลังโหลด..." : "โหลดเพิ่ม"}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="staff-modal__backdrop" role="dialog" aria-modal="true" aria-label="ประวัติการจอง">
        <div className="staff-modal__box mbk-modal" ref={boxRef}>
          <button type="button" className="staff-modal__close" onClick={onClose} aria-label="ปิด">
            <IconClose width={20} height={20} />
          </button>
          <h2>
            ประวัติการจอง <span className="mbk-modal__who">· {fullName(member.first_name, member.last_name)}</span>
          </h2>
          {body}
        </div>
      </div>
      <SlipModal booking={slipBooking} onClose={() => setSlipBooking(null)} />
    </>
  );
}
