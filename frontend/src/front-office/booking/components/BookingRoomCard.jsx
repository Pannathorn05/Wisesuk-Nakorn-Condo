import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { Skeleton } from "../../../components/common/Skeleton";
import { getRoomImage } from "../../shared/assets/branchPhotos";
import { getRoomChips } from "../../shared/utils/roomChips";
import { formatPrice } from "../../../utils/formatPrice";

const STAY_TYPE_LABEL = { daily: "ห้องพักรายวัน", monthly: "ห้องพักรายเดือน" };
const STAY_TYPE_UNIT = { daily: "วัน", monthly: "เดือน" };

// การ์ดห้องด้านซ้ายของหน้าจองและหน้าชำระเงิน (ภาพ 39–40, 43–44) — FE-91
// แสดง description ของห้องด้วย (ตกลงไว้ว่า description ไปแสดงที่หน้าจอง ไม่ใช่การ์ดค้นหา)
// room = Room จาก GET /rooms/{id} · หน้าชำระเงินที่โหลดห้องไม่ได้ส่ง fallback = Booking มาแทน (มีแค่สาขา/ห้อง)
export function BookingRoomCard({ room, fallback }) {
  if (!room && fallback) {
    return (
      <aside className="bk-room">
        <div className="bk-room__body">
          <h2>{STAY_TYPE_LABEL[fallback.stay_type] || "ห้องพัก"}</h2>
          <p className="bk-room__branch">{fallback.branch_name}</p>
          <p className="bk-room__branch">ห้อง {fallback.room_number || "-"}</p>
        </div>
      </aside>
    );
  }
  if (!room) return null;

  const chips = getRoomChips(room);
  return (
    <aside className="bk-room">
      <div className="bk-room__image">
        <ImageWithFallback src={getRoomImage(room)} alt={room.branch_name} />
      </div>
      <div className="bk-room__body">
        <h2>{STAY_TYPE_LABEL[room.stay_type] || "ห้องพัก"}</h2>
        <p className="bk-room__branch">{room.branch_name}</p>
        {chips.length > 0 && (
          <div className="bk-room__chips">
            {chips.map((c, i) => (
              <span key={`${c}-${i}`}>{c}</span>
            ))}
          </div>
        )}
        {room.description?.trim() && <p className="bk-room__desc">{room.description}</p>}
        <hr />
        <p className="bk-room__price">
          ฿{formatPrice(room.price)}
          <span>/{STAY_TYPE_UNIT[room.stay_type] || ""}</span>
        </p>
        <p className="bk-room__utility">
          ค่าน้ำ {formatPrice(room.water_rate)} บาท/ยูนิต, ค่าไฟ {formatPrice(room.electric_rate)} บาท/ยูนิต
        </p>
      </div>
    </aside>
  );
}

export function BookingRoomCardSkeleton() {
  return (
    <aside className="bk-room" aria-busy="true">
      <Skeleton height="200px" radius="0" />
      <div className="bk-room__body">
        <Skeleton width="60%" height="1.2rem" />
        <Skeleton width="80%" height="0.9rem" style={{ marginTop: 8 }} />
        <Skeleton width="40%" height="1.2rem" style={{ marginTop: 24 }} />
      </div>
    </aside>
  );
}
