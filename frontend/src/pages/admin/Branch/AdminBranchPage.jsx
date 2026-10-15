import { useEffect, useState } from "react";
import { useAdminBranch } from "../../../hooks/useAdminBranch";
import { getCurrentUser } from "../../../utils/authStorage";
import { NEARBY_CATEGORIES, branchDetailItems, groupNearbyForEdit } from "../../../utils/branchEdit";
import { getAmenityIcon } from "../../../components/icons/amenityIconMap";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { EditCard, EditToggle } from "../../superadmin/BranchEdit/EditCard";
import { DetailsModal } from "./DetailsModal";
import { AmenitiesModal } from "./AmenitiesModal";
import { NearbyModal } from "./NearbyModal";
import { ImagesCard } from "./ImagesCard";
import "../../superadmin/BranchEdit/BranchEdit.css";
import "./AdminBranchPage.css";

const NOTICE_MS = 4000;

// หน้ารายละเอียดสาขาของ admin (prototype หน้า 49–52 ภาพ 65–68) — docs/task/frontend/14-admin-branch.md FE-71…FE-76
// การ์ด 4 ใบชุดเดียวกับหน้าแก้ไขสาขาของ superadmin แต่เป็นโหมดอ่าน + modal แยกต่อการ์ด (แต่ละ modal บันทึกเส้นของตัวเอง)
// ทุกเส้นเขียนไม่ส่ง branch_id — backend ใช้สาขาของ admin คนนี้เอง (สาขาอื่น → 403)
export function AdminBranchPage() {
  const user = getCurrentUser();
  const { branch: loaded, amenities, loading, error, refetch } = useAdminBranch(user?.branch_id);

  // สำเนาที่อัปเดตตาม response ของแต่ละ modal (ไม่ต้องโหลดใหม่ทั้งหน้า)
  const [branch, setBranch] = useState(null);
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

  if (!user?.branch_id) {
    return (
      <div className="bedit-page">
        <h1 className="bedit-page__title">รายละเอียดสาขา</h1>
        <EmptyState message="บัญชีนี้ยังไม่ได้ผูกกับสาขา กรุณาติดต่อหัวหน้าผู้ดูแลระบบ" />
      </div>
    );
  }

  if (loading && !branch) {
    return (
      <div className="bedit-page">
        <Skeleton width="60%" height="2.5rem" />
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height="220px" radius="20px" style={{ marginTop: "1.5rem" }} />
        ))}
      </div>
    );
  }

  if (error && !branch) {
    // 404 = สาขาถูกปิดใช้งาน (GET /branches/{id} ของ Guest ไม่คืนสาขาที่ปิด) ลองใหม่กี่ครั้งก็เหมือนเดิม (Gap 2)
    return (
      <div className="bedit-page">
        <h1 className="bedit-page__title">รายละเอียดสาขา</h1>
        {error.status === 404 ? (
          <EmptyState message="ไม่พบข้อมูลสาขาของคุณ (สาขาอาจถูกปิดใช้งาน) กรุณาติดต่อหัวหน้าผู้ดูแลระบบ" />
        ) : (
          <ErrorState message={error.message || "โหลดข้อมูลสาขาไม่สำเร็จ"} onRetry={refetch} />
        )}
      </div>
    );
  }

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
      <ImagesCard branch={branch} onChange={setBranch} onNotice={setNotice} onStale={refetch} />

      {modal?.type === "details" && <DetailsModal branch={branch} onClose={() => setModal(null)} onSaved={saved} />}
      {modal?.type === "amenities" && (
        <AmenitiesModal branch={branch} amenities={amenities} onClose={() => setModal(null)} onSaved={saved} onPartialFailure={refetch} />
      )}
      {modal?.type === "nearby" && (
        <NearbyModal branch={branch} category={modal.category} onClose={() => setModal(null)} onSaved={saved} />
      )}
    </div>
  );
}
