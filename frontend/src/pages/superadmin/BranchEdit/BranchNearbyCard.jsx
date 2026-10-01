import { IconTrash } from "../../../components/icons";
import { NEARBY_CATEGORIES, groupNearbyForEdit } from "../../../utils/branchEdit";
import { EditToggle } from "./EditCard";

// การ์ด "สถานที่ใกล้เคียง" — FE-44 · กล่องย่อยรายหมวดมีปุ่ม "แก้ไขข้อมูล" ของตัวเองตามภาพ 57
// แต่ PUT /nearby แทนที่ "ทุกหมวด" พร้อมกัน → draft เก็บสำเนาทุกหมวดเสมอ (หมวดที่ไม่ได้แก้ส่งค่าเดิมกลับไป)
// draft = { groups: {category: [{name, distance}]}, editing: string[] } · null = ไม่มีหมวดไหนถูกแก้
export function BranchNearbyCard({ branch, draft, onDraftChange, rowErrors, error, disabled }) {
  const original = groupNearbyForEdit(branch.nearby_places);
  const groups = draft?.groups || original;
  const editing = draft?.editing || [];

  // หมวดตามภาพก่อน แล้วต่อด้วยหมวดอื่นที่มีในข้อมูลจริง (ถ้ามี) ไม่ซ่อนทิ้ง
  const known = new Set(NEARBY_CATEGORIES.map((c) => c.key));
  const boxes = [
    ...NEARBY_CATEGORIES,
    ...Object.keys(groups)
      .filter((k) => !known.has(k))
      .map((k) => ({ key: k, label: k || "อื่น ๆ" })),
  ];

  function toggleCategory(cat) {
    if (!editing.includes(cat)) {
      onDraftChange({ groups: draft?.groups || original, editing: [...editing, cat] });
      return;
    }
    // ยกเลิกแก้หมวดนี้ = คืนค่าเดิมเฉพาะหมวดนี้
    const nextEditing = editing.filter((c) => c !== cat);
    if (nextEditing.length === 0) onDraftChange(null);
    else onDraftChange({ groups: { ...draft.groups, [cat]: original[cat] || [] }, editing: nextEditing });
  }

  function updateRows(cat, rows) {
    onDraftChange({ ...draft, groups: { ...draft.groups, [cat]: rows } });
  }

  return (
    <section className="bedit-card">
      <h2 className="bedit-card__title">สถานที่ใกล้เคียง</h2>
      <div className="bedit-card__body">
        {boxes.map(({ key, label }) => {
          const rows = groups[key] || [];
          const isEditing = editing.includes(key);
          return (
            <div className="bedit-nearby" key={key}>
              <h3>{label}</h3>
              {rows.length === 0 && !isEditing && <p className="bedit-muted">ยังไม่มีสถานที่ในหมวดนี้</p>}
              {rows.length > 0 && (
                <div className="bedit-nearby__head">
                  <span>สถานที่</span>
                  <span>ระยะทาง</span>
                </div>
              )}
              {rows.map((row, i) => {
                const rowErr = rowErrors?.[`${key}:${i}`];
                return (
                  <div className="bedit-nearby__row" key={i}>
                    {isEditing ? (
                      <>
                        <input
                          value={row.name}
                          disabled={disabled}
                          aria-label={`${label} รายการที่ ${i + 1} ชื่อสถานที่`}
                          aria-invalid={Boolean(rowErr)}
                          onChange={(e) => updateRows(key, rows.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))}
                        />
                        <input
                          value={row.distance}
                          disabled={disabled}
                          aria-label={`${label} รายการที่ ${i + 1} ระยะทาง`}
                          onChange={(e) => updateRows(key, rows.map((r, j) => (j === i ? { ...r, distance: e.target.value } : r)))}
                        />
                        <button
                          type="button"
                          className="bedit-icon-btn"
                          disabled={disabled}
                          aria-label={`ลบ ${row.name || `รายการที่ ${i + 1}`}`}
                          onClick={() => updateRows(key, rows.filter((_, j) => j !== i))}
                        >
                          <IconTrash width={18} height={18} />
                        </button>
                        {rowErr && <span className="bedit-field__error bedit-nearby__err">{rowErr}</span>}
                      </>
                    ) : (
                      <>
                        <div className="bedit-field__value">{row.name}</div>
                        <div className="bedit-field__value">{row.distance || "-"}</div>
                      </>
                    )}
                  </div>
                );
              })}
              <div className="bedit-card__footer">
                {isEditing && (
                  <button
                    type="button"
                    className="bedit-link-btn"
                    disabled={disabled}
                    onClick={() => updateRows(key, [...rows, { name: "", distance: "" }])}
                  >
                    + เพิ่มสถานที่
                  </button>
                )}
                <EditToggle editing={isEditing} onClick={() => toggleCategory(key)} disabled={disabled} />
              </div>
            </div>
          );
        })}
        {error && (
          <p className="bedit-banner" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
