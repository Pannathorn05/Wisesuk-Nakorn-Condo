import { formatPrice } from "../../../utils/formatPrice";
import { DETAIL_FIELDS, branchToDetailsForm } from "../../../utils/branchEdit";
import { EditCard } from "./EditCard";

const has = (v) => v !== undefined && v !== null;

// โหมดอ่าน: รวมช่องเป็นข้อความแบบในภาพ 57 ("เริ่มต้น 2,200 - 3,400 บาท/เดือน", "2 ตึก 5 ชั้น/ตึก")
// "ที่จอดรถ" ไม่มี field ใน Branch จึงไม่แสดง (ห้าม hardcode "ฟรี" — ดู Gap)
function readItems(b) {
  let monthly = "ไม่มีห้องรายเดือน";
  if (has(b.monthly_price_min) && has(b.monthly_price_max) && b.monthly_price_max !== b.monthly_price_min) {
    monthly = `เริ่มต้น ${formatPrice(b.monthly_price_min)} - ${formatPrice(b.monthly_price_max)} บาท/เดือน`;
  } else if (has(b.monthly_price_min)) {
    monthly = `เริ่มต้น ${formatPrice(b.monthly_price_min)} บาท/เดือน`;
  }
  return [
    ["รายวัน", has(b.daily_price_from) ? `เริ่มต้น ${formatPrice(b.daily_price_from)} บาท/วัน` : "ไม่มีห้องรายวัน"],
    ["รายเดือน", monthly],
    ["เงินประกัน", `${formatPrice(b.deposit)} บาท`],
    ["ค่าน้ำ", `${b.water_rate} บาท/ยูนิต`],
    ["ค่าไฟ", `${b.electric_rate} บาท/ยูนิต`],
    ["จำนวนตึก", `${b.building_count} ตึก ${b.floor_count} ชั้น/ตึก`],
    ["Line", b.line_id || "-"],
    ["เบอร์โทรศัพท์", (b.phones || []).join(", ") || "-"],
  ];
}

// การ์ด "รายละเอียดสาขา" — FE-42 · บันทึกจริงอยู่ที่ปุ่ม "บันทึก" ท้ายหน้า (BranchEditPage)
export function BranchDetailsCard({ branch, draft, onDraftChange, fieldErrors, error, disabled }) {
  const editing = Boolean(draft);

  function toggle() {
    onDraftChange(editing ? null : branchToDetailsForm(branch));
  }

  return (
    <EditCard title="รายละเอียดสาขา" editing={editing} onToggle={toggle} disabled={disabled} error={error}>
      {!editing ? (
        <div className="bedit-grid">
          {readItems(branch).map(([label, value]) => (
            <div className="bedit-field" key={label}>
              <span className="bedit-field__label">{label}</span>
              <div className="bedit-field__value">{value}</div>
            </div>
          ))}
          <div className="bedit-field bedit-field--full">
            <span className="bedit-field__label">ที่อยู่</span>
            <div className="bedit-field__value bedit-field__value--multi">{branch.address || "-"}</div>
          </div>
        </div>
      ) : (
        <div className="bedit-grid">
          {DETAIL_FIELDS.map(({ key, label, type, optional }) => {
            const err = fieldErrors?.[key];
            const props = {
              id: `bedit-${key}`,
              value: draft[key],
              disabled,
              "aria-invalid": Boolean(err),
              onChange: (e) => onDraftChange({ ...draft, [key]: e.target.value }),
            };
            return (
              <label className={`bedit-field ${type === "textarea" ? "bedit-field--full" : ""}`} key={key} htmlFor={props.id}>
                <span className="bedit-field__label">{label}</span>
                {type === "textarea" ? (
                  <textarea rows={3} {...props} />
                ) : (
                  <input
                    type="text"
                    inputMode={type === "number" || type === "integer" ? "decimal" : undefined}
                    placeholder={optional ? "เว้นว่าง = ไม่มี" : undefined}
                    {...props}
                  />
                )}
                {err && <span className="bedit-field__error">{err}</span>}
              </label>
            );
          })}
        </div>
      )}
    </EditCard>
  );
}
