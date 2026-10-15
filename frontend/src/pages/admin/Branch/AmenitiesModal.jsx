import { useRef, useState } from "react";
import { setBranchAmenities } from "../../../api/superadminApi";
import { getAmenityIcon } from "../../../components/icons/amenityIconMap";
import { BranchModal, branchErrorText } from "./BranchModal";

const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

// modal "แก้ไขสิ่งอำนวยความสะดวก" (ภาพ 67) — FE-73 · แสดงครบทุกรายการจาก master (ภาพวาดไว้ 8 จาก 24)
// ⚠️ PUT /branch/amenities ไม่อยู่ใน transaction: 409/500 เกิด "หลังลบรายการเดิมไปแล้ว" (Gap 5)
//    → ไม่ปิด modal คง draft ไว้ให้กดบันทึกซ้ำ และให้หน้าแม่โหลดค่าจริงตอนนี้มาแสดงในการ์ด
export function AmenitiesModal({ branch, branchId, amenities, onClose, onSaved, onPartialFailure }) {
  const initial = useRef(new Set((branch.amenities || []).map((a) => a.id)));
  const busyRef = useRef(false);
  const [selected, setSelected] = useState(() => new Set(initial.current));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(id) {
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function save() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    // ส่งเฉพาะ id ที่มีใน master และไม่ซ้ำ (Set) — กัน 500/409 ตั้งแต่ต้นทาง
    const master = new Set(amenities.map((a) => a.id));
    const ids = [...selected].filter((id) => master.has(id));
    try {
      const res = await setBranchAmenities(branchId, ids);
      busyRef.current = false;
      onSaved({ ...branch, amenities: res.data ?? [] }, "บันทึกสิ่งอำนวยความสะดวกแล้ว");
    } catch (err) {
      const partial = err?.status === 409 || err?.status >= 500;
      setError(
        partial
          ? 'บันทึกไม่สำเร็จ รายการเดิมอาจถูกล้างไปแล้ว — กด "บันทึก" อีกครั้งเพื่อบันทึกรายการที่เลือกไว้'
          : branchErrorText(err, "บันทึกไม่สำเร็จ กรุณาลองใหม่")
      );
      if (partial) onPartialFailure();
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <BranchModal
      title="แก้ไขสิ่งอำนวยความสะดวก"
      dirty={!sameSet(selected, initial.current)}
      busy={busy}
      error={error}
      onClose={onClose}
      onSave={save}
    >
      {amenities.length === 0 ? (
        <p className="bedit-muted">ยังไม่มีรายการสิ่งอำนวยความสะดวกในระบบ</p>
      ) : (
        <div className="bedit-amenities abr-amenity-list">
          {amenities.map((a) => {
            const Icon = getAmenityIcon(a.icon);
            return (
              <label key={a.id} className="bedit-amenity">
                <input type="checkbox" checked={selected.has(a.id)} disabled={busy} onChange={() => toggle(a.id)} />
                <Icon width={22} height={22} />
                <span>{a.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </BranchModal>
  );
}
