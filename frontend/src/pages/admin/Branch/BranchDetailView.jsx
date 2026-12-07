import { useEffect, useState } from "react";
import { NEARBY_CATEGORIES, branchDetailItems, groupNearbyForEdit } from "../../../utils/branchEdit";
import { getAmenityIcon } from "../../../components/icons/amenityIconMap";
import { EditCard, EditToggle } from "../../superadmin/BranchEdit/EditCard";
import { DetailsModal } from "./DetailsModal";
import { AmenitiesModal } from "./AmenitiesModal";
import { NearbyModal } from "./NearbyModal";
import { ImagesCard } from "./ImagesCard";
import "../../superadmin/BranchEdit/BranchEdit.css";
import "./AdminBranchPage.css";

const NOTICE_MS = 4000;

// หน้ารายละเอียดสาขาแบบ "การ์ดอ่าน + modal แยกต่อการ์ด" (prototype ภาพ 65–68) — ใช้ร่วมกัน 2 บทบาท:
//   - admin (AdminBranchPage)            branchId = undefined → ไม่ส่ง branch_id (backend ใช้สาขาของ admin เอง)
//   - superadmin (BranchEditPage, ภาพ 57) branchId = "brn-xxx" → ต้องส่ง branch_id ไม่งั้น 400 "กรุณาระบุสาขา"
// แต่ละ modal บันทึก endpoint ของตัวเองทันที (ไม่มีปุ่มบันทึกรวมท้ายหน้า — ผู้ใช้ขอให้ superadmin เหมือน admin 2026-10-15)
// loaded = Branch ล่าสุดจากหน้าแม่ · onStale = ให้หน้าแม่โหลดใหม่ (หลัง 409/500 ของ amenities หรือ 404 ตอนลบรูป)
export function BranchDetailView({ loaded, amenities, branchId, onStale }) {
  // สำเนาที่อัปเดตตาม response ของแต่ละ modal (ไม่ต้องโหลดใหม่ทั้งหน้า)
  const [branch, setBranch] = useState(loaded);
  const [modal, setModal] = useState(null); // { type: "details" | "amenities" | "nearby", category? }
  const [notice, setNotice] = useState("");

  useEffect(() => setBranch(loaded), [loaded]);
  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), NOTICE_MS);
    return () => clearTimeout(t);
  }, [notice]);

  const saved = (next, text) => {
    setBranch(next);
    setModal(null);
    setNotice(text);
  };

  if (!branch) return null;

  const selectedAmenities = new Set((branch.amenities || []).map((a) => a.id));
  const nearby = groupNearbyForEdit(branch.nearby_places);
  const known = new Set(NEARBY_CATEGORIES.map((c) => c.key));
  const nearbyBoxes = [
    ...NEARBY_CATEGORIES,
    ...Object.keys(nearby)
      .filter((k) => !known.has(k))
      .map((k) => ({ key: k, label: k || "อื่น ๆ" })),
  ];

  return (
    <div className="bedit-page abr-page">
      <h1 className="bedit-page__title">รายละเอียดสาขา{branch.name}</h1>

      {notice && (
        <p className="bedit-success" role="status">
          {notice}
        </p>
      )}

      {/* ภาพ 65 ① รายละเอียดสาขา — โหมดอ่าน 3 คอลัมน์ ("ที่จอดรถ" ไม่มี field จึงไม่แสดง) */}
      <EditCard title="รายละเอียดสาขา" editing={false} onToggle={() => setModal({ type: "details" })}>
        <div className="bedit-grid abr-read-grid">
          {branchDetailItems(branch).map(([label, value]) => (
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
      </EditCard>

      {/* ② สิ่งอำนวยความสะดวก — ครบทุกรายการจาก master ติ๊กตามข้อมูลจริงแบบอ่านอย่างเดียว */}
      <EditCard title="สิ่งอำนวยความสะดวก" editing={false} onToggle={() => setModal({ type: "amenities" })}>
        {amenities.length === 0 ? (
          <p className="bedit-muted">ยังไม่มีรายการสิ่งอำนวยความสะดวกในระบบ</p>
        ) : (
          <div className="bedit-amenities">
            {amenities.map((a) => {
              const Icon = getAmenityIcon(a.icon);
              return (
                <label key={a.id} className="bedit-amenity is-readonly">
                  <input type="checkbox" checked={selectedAmenities.has(a.id)} disabled readOnly />
                  <Icon width={22} height={22} />
                  <span>{a.name}</span>
                </label>
              );
            })}
          </div>
        )}
      </EditCard>

      {/* ③ สถานที่ใกล้เคียง — กล่องย่อยรายหมวด แต่ละหมวดมีปุ่มแก้ไขของตัวเอง (ภาพ 68 เปิดทีละหมวด) */}
      <section className="bedit-card">
        <h2 className="bedit-card__title">สถานที่ใกล้เคียง</h2>
        <div className="bedit-card__body">
          {nearbyBoxes.map((cat) => {
            const rows = nearby[cat.key] || [];
            return (
              <div className="bedit-nearby" key={cat.key}>
                <h3>{cat.label}</h3>
                {rows.length === 0 ? (
                  <p className="bedit-muted">ยังไม่มีข้อมูล</p>
                ) : (
                  <>
                    <div className="bedit-nearby__head">
                      <span>สถานที่</span>
                      <span>ระยะทาง</span>
                    </div>
                    {rows.map((row, i) => (
                      <div className="bedit-nearby__row" key={i}>
                        <div className="bedit-field__value">{row.name}</div>
                        <div className="bedit-field__value">{row.distance || "-"}</div>
                      </div>
                    ))}
                  </>
                )}
                <div className="bedit-card__footer">
                  <EditToggle editing={false} onClick={() => setModal({ type: "nearby", category: cat })} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ④ รูปภาพ */}
      <ImagesCard branch={branch} branchId={branchId} onChange={setBranch} onNotice={setNotice} onStale={onStale} />

      {modal?.type === "details" && <DetailsModal branch={branch} branchId={branchId} onClose={() => setModal(null)} onSaved={saved} />}
      {modal?.type === "amenities" && (
        <AmenitiesModal
          branch={branch}
          branchId={branchId}
          amenities={amenities}
          onClose={() => setModal(null)}
          onSaved={saved}
          onPartialFailure={onStale}
        />
      )}
      {modal?.type === "nearby" && (
        <NearbyModal branch={branch} branchId={branchId} category={modal.category} onClose={() => setModal(null)} onSaved={saved} />
      )}
    </div>
  );
}
