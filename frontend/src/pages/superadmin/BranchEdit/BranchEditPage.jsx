import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useBranchForEdit } from "../../../hooks/useAllBranches";
import {
  updateBranch,
  setBranchAmenities,
  replaceBranchNearby,
  uploadBranchImage,
  deleteBranchImage,
} from "../../../api/superadminApi";
import { buildUpdateBranchPayload, parseDetailsForm, flattenNearbyGroups } from "../../../utils/branchEdit";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { BranchDetailsCard } from "./BranchDetailsCard";
import { BranchAmenitiesCard } from "./BranchAmenitiesCard";
import { BranchNearbyCard } from "./BranchNearbyCard";
import { BranchImagesCard } from "./BranchImagesCard";
import "./BranchEdit.css";

const SECTION_LABEL = {
  details: "รายละเอียดสาขา",
  amenities: "สิ่งอำนวยความสะดวก",
  nearby: "สถานที่ใกล้เคียง",
  images: "รูปภาพ",
};
// ลำดับการยิงตอนกด "บันทึก" (Gap ข้อ 3) — ทีละเส้น หยุดที่เส้นแรกที่ error
const SAVE_ORDER = ["details", "amenities", "nearby", "images"];

// error ที่จับได้ฝั่ง client ก่อนยิง — ไม่ต้องแสดงข้อความซ้ำในแถบสรุป
class ClientValidationError extends Error {}

const EMPTY_DRAFTS = { details: null, amenities: null, nearby: null, images: null };

// หน้าแก้ไขรายละเอียดสาขา (prototype หน้า 44 ภาพ 57) — docs/task/frontend/09-superadmin-branches.md FE-41…FE-46
// แต่ละการ์ดกด "แก้ไขข้อมูล" แล้วเก็บการแก้ไว้เป็น draft · ปุ่ม "บันทึก" ท้ายหน้ายิงเฉพาะการ์ดที่มี draft
export function BranchEditPage() {
  const { branchId } = useParams();
  const navigate = useNavigate();
  const { branch: loaded, amenities, loading, error, refetch } = useBranchForEdit(branchId);

  // สำเนาที่อัปเดตตาม response ของแต่ละเส้นที่บันทึกสำเร็จ (ไม่ต้องโหลดใหม่ทั้งหน้า)
  const [branch, setBranch] = useState(null);
  const [drafts, setDrafts] = useState(EMPTY_DRAFTS);
  const [errors, setErrors] = useState({});
  const [detailFieldErrors, setDetailFieldErrors] = useState({});
  const [nearbyRowErrors, setNearbyRowErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [report, setReport] = useState(null); // { ok: boolean, text: string }

  useEffect(() => {
    setBranch(loaded);
    setDrafts(EMPTY_DRAFTS);
  }, [loaded]);

  const dirty = Object.values(drafts).some(Boolean);

  // เตือนก่อนปิดแท็บ/รีโหลดเมื่อมีการแก้ค้าง
  // (BrowserRouter ไม่ใช่ data router จึงใช้ useBlocker กันการกดเมนู sidebar ไม่ได้ — กันได้แค่ปุ่ม "ยกเลิก")
  useEffect(() => {
    if (!dirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function setDraft(section, value) {
    setDrafts((d) => ({ ...d, [section]: value }));
    setErrors((e) => ({ ...e, [section]: "" }));
    if (section === "details") setDetailFieldErrors({});
    if (section === "nearby") setNearbyRowErrors({});
    setReport(null);
  }

  // ---- ขั้นบันทึกแต่ละการ์ด: คืน branch ก้อนใหม่ ----
  async function saveDetails(current) {
    const { values, errors: fe } = parseDetailsForm(drafts.details);
    if (Object.keys(fe).length) {
      setDetailFieldErrors(fe);
      throw new ClientValidationError("กรุณาแก้ช่องที่ไม่ถูกต้อง");
    }
    try {
      const res = await updateBranch(current.id, buildUpdateBranchPayload(current, values));
      return res.data;
    } catch (err) {
      if (err.fields) setDetailFieldErrors(err.fields);
      throw err;
    }
  }

  async function saveAmenities(current) {
    // ส่งเฉพาะ id ที่มีใน master + ไม่ซ้ำ — กัน 500/409 ที่เกิด "หลังลบรายการเดิมไปแล้ว"
    const master = new Set(amenities.map((a) => a.id));
    const ids = [...drafts.amenities].filter((id) => master.has(id));
    try {
      const res = await setBranchAmenities(current.id, ids);
      return { ...current, amenities: res.data ?? [] };
    } catch (err) {
      if (err.status === 409 || err.status >= 500) {
        err.message = `${err.message} — รายการเดิมของสาขานี้อาจถูกล้างไปแล้ว กรุณากด "บันทึก" อีกครั้ง`;
      }
      throw err;
    }
  }

  async function saveNearby(current) {
    const rowErrs = {};
    for (const [cat, rows] of Object.entries(drafts.nearby.groups)) {
      rows.forEach((r, i) => {
        if (!r.name.trim()) rowErrs[`${cat}:${i}`] = "กรุณากรอกชื่อสถานที่";
      });
    }
    if (Object.keys(rowErrs).length) {
      setNearbyRowErrors(rowErrs);
      throw new ClientValidationError("กรุณากรอกชื่อสถานที่ให้ครบ");
    }
    try {
      const res = await replaceBranchNearby(current.id, flattenNearbyGroups(drafts.nearby.groups));
      return { ...current, nearby_places: res.data ?? [] };
    } catch (err) {
      // 422 ใส่ข้อความเจาะจง ("รายการที่ N ยังไม่ได้กรอกชื่อสถานที่") ไว้ใน fields.items ส่วน message เป็นข้อความกลาง
      if (err.fields?.items) err.message = err.fields.items;
      throw err;
    }
  }

  // รูป: ลบก่อนแล้วอัปโหลดทีละไฟล์ · สำเร็จไปแล้วเท่าไหร่ตัดออกจาก draft ทันที กดบันทึกซ้ำจะไม่ยิงซ้ำ
  async function saveImages(current) {
    let next = current;
    const pending = [...drafts.images.pending];
    const removed = [...drafts.images.removed];
    const sync = () => setDrafts((d) => ({ ...d, images: { pending: [...pending], removed: [...removed] } }));
    try {
      while (removed.length) {
        const id = removed[0];
        try {
          await deleteBranchImage(current.id, id);
        } catch (err) {
          if (err.status !== 404) throw err;
          // 404 = รูปถูกลบไปแล้ว (อาจจากแท็บอื่น) ผลลัพธ์เท่ากับที่ต้องการ จึงถือว่าสำเร็จ
        }
        removed.shift();
        next = { ...next, images: (next.images || []).filter((img) => img.id !== id) };
      }
      while (pending.length) {
        const file = pending[0];
        try {
          const res = await uploadBranchImage(current.id, file);
          next = { ...next, images: [...(next.images || []), res.data] };
        } catch (err) {
          err.message = `${file.name}: ${err.message}`;
          throw err;
        }
        pending.shift();
      }
      return next;
    } catch (err) {
      setBranch(next);
      sync();
      throw err;
    }
  }

  const SAVERS = { details: saveDetails, amenities: saveAmenities, nearby: saveNearby, images: saveImages };

  async function handleSave() {
    const sections = SAVE_ORDER.filter((s) => drafts[s]);
    if (!sections.length) return;
    setSaving(true);
    setReport(null);
    setErrors({});

    let current = branch;
    const done = [];
    for (const section of sections) {
      try {
        current = await SAVERS[section](current);
        setBranch(current);
        setDrafts((d) => ({ ...d, [section]: null }));
        done.push(section);
      } catch (err) {
        setErrors((e) => ({ ...e, [section]: err.message }));
        const rest = sections.slice(sections.indexOf(section) + 1);
        setReport({
          ok: false,
          text: [
            done.length && `บันทึกแล้ว: ${done.map((s) => SECTION_LABEL[s]).join(", ")}`,
            `ไม่สำเร็จ: ${SECTION_LABEL[section]}${err instanceof ClientValidationError ? "" : ` (${err.message})`}`,
            rest.length && `ยังไม่ได้บันทึก: ${rest.map((s) => SECTION_LABEL[s]).join(", ")}`,
          ]
            .filter(Boolean)
            .join(" · "),
        });
        setSaving(false);
        return;
      }
    }
    setReport({ ok: true, text: "บันทึกเรียบร้อยแล้ว" });
    setSaving(false);
  }

  function handleCancel() {
    if (dirty && !window.confirm("ยกเลิกการแก้ไขที่ยังไม่ได้บันทึกทั้งหมดใช่หรือไม่?")) return;
    navigate("/superadmin/branches");
  }

  if (loading) {
    return (
      <div className="bedit-page">
        <Skeleton width="60%" height="40px" radius="8px" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height="220px" radius="20px" style={{ marginTop: "1.5rem" }} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bedit-page">
        <ErrorState message="โหลดข้อมูลสาขาไม่สำเร็จ" onRetry={refetch} />
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="bedit-page">
        <EmptyState message="ไม่พบสาขาที่ต้องการ">
          <Link to="/superadmin/branches" className="btn btn-outline">
            กลับไปหน้าจัดการสาขา
          </Link>
        </EmptyState>
      </div>
    );
  }

  const common = { disabled: saving };

  return (
    <div className="bedit-page">
      <h1 className="bedit-page__title">รายละเอียดสาขา{branch.name}</h1>

      <BranchDetailsCard
        {...common}
        branch={branch}
        draft={drafts.details}
        onDraftChange={(v) => setDraft("details", v)}
        fieldErrors={detailFieldErrors}
        error={errors.details}
      />
      <BranchAmenitiesCard
        {...common}
        branch={branch}
        amenities={amenities}
        draft={drafts.amenities}
        onDraftChange={(v) => setDraft("amenities", v)}
        error={errors.amenities}
      />
      <BranchNearbyCard
        {...common}
        branch={branch}
        draft={drafts.nearby}
        onDraftChange={(v) => setDraft("nearby", v)}
        rowErrors={nearbyRowErrors}
        error={errors.nearby}
      />
      <BranchImagesCard
        {...common}
        branch={branch}
        draft={drafts.images}
        onDraftChange={(v) => setDraft("images", v)}
        error={errors.images}
      />

      {report && (
        <p className={report.ok ? "bedit-success" : "bedit-banner"} role={report.ok ? "status" : "alert"}>
          {report.text}
        </p>
      )}

      <div className="bedit-page__actions">
        <button type="button" className="btn bedit-btn-muted" onClick={handleCancel} disabled={saving}>
          ยกเลิก
        </button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!dirty || saving}>
          {saving ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </div>
    </div>
  );
}
