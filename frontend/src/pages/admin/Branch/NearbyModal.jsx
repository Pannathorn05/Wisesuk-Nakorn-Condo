import { useRef, useState } from "react";
import { replaceBranchNearby } from "../../../api/superadminApi";
import { IconTrash } from "../../../components/icons/index";
import { groupNearbyForEdit, flattenNearbyGroups, cleanNearbyRows } from "../../../utils/branchEdit";
import { BranchModal, branchErrorText } from "./BranchModal";

// modal "แก้ไขสถานที่ใกล้เคียง" รายหมวด (ภาพ 68) — FE-74
// PUT /branch/nearby แทนที่ "ทุกหมวด" → แก้หมวดเดียวแต่ส่งทุกหมวด (หมวดอื่นส่งค่าเดิม) ไม่งั้นหมวดอื่นหายหมด (Gap 6)
// ภาพมีถังขยะทั้งช่องชื่อและช่องระยะทาง แต่ backend เก็บคู่กัน → ลบได้ทั้งแถว ใช้ถังขยะอันเดียวต่อแถว
export function NearbyModal({ branch, branchId, category, onClose, onSaved }) {
  const groups = useRef(groupNearbyForEdit(branch.nearby_places));
  const initial = useRef(JSON.stringify(groups.current[category.key] || []));
  const busyRef = useRef(false);
  const [rows, setRows] = useState(() => (groups.current[category.key] || []).map((r) => ({ ...r })));
  const [rowErrors, setRowErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (i, key, value) => {
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [key]: value } : r)));
    setRowErrors((e) => ({ ...e, [i]: undefined }));
  };

  async function save() {
    if (busyRef.current) return;
    const { rows: cleaned, errors } = cleanNearbyRows(rows);
    setRowErrors(errors);
    if (Object.keys(errors).length) {
      setError(Object.values(errors)[0]);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError("");
    try {
      const items = flattenNearbyGroups({ ...groups.current, [category.key]: cleaned });
      const res = await replaceBranchNearby(branchId, items);
      busyRef.current = false;
      onSaved({ ...branch, nearby_places: res.data ?? [] }, `บันทึกสถานที่ใกล้เคียง (${category.label}) แล้ว`);
    } catch (err) {
      // 422 ใส่ข้อความเจาะจงไว้ที่ fields.items ("รายการที่ N ยังไม่ได้กรอกชื่อสถานที่")
      setError(err?.fields?.items || branchErrorText(err, "บันทึกไม่สำเร็จ กรุณาลองใหม่"));
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <BranchModal
      title="แก้ไขสถานที่ใกล้เคียง"
      subtitle={category.label}
      headerAction={
        <button type="button" className="abr-add-row" disabled={busy} onClick={() => setRows((rs) => [...rs, { name: "", distance: "" }])}>
          เพิ่มข้อมูล
        </button>
      }
      dirty={JSON.stringify(rows) !== initial.current}
      busy={busy}
      error={error}
      onClose={onClose}
      onSave={save}
    >
      {rows.length === 0 ? (
        <p className="bedit-muted">ยังไม่มีสถานที่ในหมวดนี้ กด "เพิ่มข้อมูล" เพื่อเพิ่ม</p>
      ) : (
        <>
          <div className="abr-nearby-head">
            <span>สถานที่</span>
            <span>ระยะทาง</span>
          </div>
          {rows.map((row, i) => (
            <div className="abr-nearby-row" key={i}>
              <input
                value={row.name}
                disabled={busy}
                aria-label={`รายการที่ ${i + 1} ชื่อสถานที่`}
                aria-invalid={Boolean(rowErrors[i])}
                onChange={(e) => update(i, "name", e.target.value)}
              />
              <input value={row.distance} disabled={busy} aria-label={`รายการที่ ${i + 1} ระยะทาง`} onChange={(e) => update(i, "distance", e.target.value)} />
              <button
                type="button"
                className="abr-trash"
                disabled={busy}
                aria-label={`ลบ ${row.name || `รายการที่ ${i + 1}`}`}
                onClick={() => {
                  setRows((rs) => rs.filter((_, j) => j !== i));
                  setRowErrors({});
                }}
              >
                <IconTrash width={18} height={18} />
              </button>
              {rowErrors[i] && <span className="bedit-field__error abr-nearby-row__err">{rowErrors[i]}</span>}
            </div>
          ))}
        </>
      )}
    </BranchModal>
  );
}
