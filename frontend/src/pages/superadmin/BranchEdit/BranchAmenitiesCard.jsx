import { getAmenityIcon } from "../../../components/icons/amenityIconMap";
import { EditCard } from "./EditCard";

// การ์ด "สิ่งอำนวยความสะดวก" — FE-43
// ภาพ 57 วาดไว้ 8 รายการ แต่ master จริงมี 24 → แสดงครบจาก GET /amenities (ห้าม hardcode)
// draft = Set ของ amenity id ที่ติ๊ก · null = โหมดอ่าน (checkbox disabled แสดงค่าปัจจุบัน)
export function BranchAmenitiesCard({ branch, amenities, draft, onDraftChange, error, disabled }) {
  const editing = Boolean(draft);
  const selected = draft || new Set((branch.amenities || []).map((a) => a.id));

  function toggle() {
    onDraftChange(editing ? null : new Set((branch.amenities || []).map((a) => a.id)));
  }

  function toggleAmenity(id) {
    const next = new Set(draft);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onDraftChange(next);
  }

  return (
    <EditCard title="สิ่งอำนวยความสะดวก" editing={editing} onToggle={toggle} disabled={disabled} error={error}>
      {amenities.length === 0 ? (
        <p className="bedit-muted">ยังไม่มีรายการสิ่งอำนวยความสะดวกในระบบ</p>
      ) : (
        <div className="bedit-amenities">
          {amenities.map((a) => {
            const Icon = getAmenityIcon(a.icon);
            return (
              <label key={a.id} className={`bedit-amenity ${editing ? "" : "is-readonly"}`}>
                <input
                  type="checkbox"
                  checked={selected.has(a.id)}
                  disabled={!editing || disabled}
                  onChange={() => toggleAmenity(a.id)}
                />
                <Icon width={22} height={22} />
                <span>{a.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </EditCard>
  );
}
