import { formatPrice } from "../../utils/formatPrice";
import "./StatTile.css";

// การ์ดตัวเลข 1 ช่อง ใช้ร่วมกันระหว่างแดชบอร์ด superadmin (ภาพ 52) และ admin (ภาพ 60)
// ตัวเศษ/ตัวส่วน map ตาม description ที่ spec กำกับไว้รายฟิลด์ (BranchStats)
export function StatTile({ label, Icon, value, total, unit }) {
  return (
    <div className="stat-tile">
      <div className="stat-tile__head">
        <span>{label}</span>
        <Icon width={20} height={20} />
      </div>
      <div className="stat-tile__body">
        <strong>{formatPrice(value)}</strong>
        <span className="stat-tile__total">
          / {formatPrice(total)} {unit}
        </span>
      </div>
    </div>
  );
}
