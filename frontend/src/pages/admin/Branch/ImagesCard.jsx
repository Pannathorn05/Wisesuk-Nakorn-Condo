import { useRef, useState } from "react";
import { uploadBranchImage, deleteBranchImage } from "../../../api/superadminApi";
import { IconTrash, IconUpload } from "../../../components/icons/index";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { validateImageFile } from "../../../utils/branchEdit";
import { EditCard } from "../../superadmin/BranchEdit/EditCard";
import { branchErrorText } from "./BranchModal";

// การ์ด "รูปภาพ" (ภาพ 65 — ใช้ร่วมกับหน้า superadmin) — FE-75 · ภาพไม่มี modal ของการ์ดนี้ (Gap 7):
//   - เลือกไฟล์แล้วอัปโหลดทันทีทีละรูป (แต่ละรูปเป็น request อิสระ ไม่ต้องรอปุ่มบันทึก)
//   - "แก้ไขข้อมูล" = เข้าโหมดลบรูป (ถังขยะบนรูป + confirm ทุกครั้ง)
export function ImagesCard({ branch, branchId, onChange, onNotice, onStale }) {
  const inputRef = useRef(null);
  const busyRef = useRef(false);
  const [deleting, setDeleting] = useState(false); // โหมดลบ
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const images = branch.images || [];

  async function handleFiles(fileList) {
    if (busyRef.current) return;
    const files = Array.from(fileList || []);
    const bad = files.map((f) => [f, validateImageFile(f)]).filter(([, msg]) => msg);
    const good = files.filter((f) => !validateImageFile(f));
    const problems = bad.map(([f, msg]) => `${f.name}: ${msg}`);
    if (good.length === 0) {
      setError(problems.join(" · "));
      return;
    }
    busyRef.current = true;
    setError("");
    let current = branch;
    let done = 0;
    for (const [i, file] of good.entries()) {
      setBusy(`กำลังอัปโหลด ${i + 1}/${good.length}...`);
      try {
        const res = await uploadBranchImage(branchId, file);
        current = { ...current, images: [...(current.images || []), res.data] };
        onChange(current);
        done += 1;
      } catch (err) {
        problems.push(`${file.name}: ${branchErrorText(err, "อัปโหลดไม่สำเร็จ")}`);
      }
    }
    busyRef.current = false;
    setBusy("");
    if (problems.length) setError(problems.join(" · "));
    if (done) onNotice(`อัปโหลดรูปแล้ว ${done} รูป`);
  }

  async function remove(img) {
    if (busyRef.current) return;
    if (!window.confirm("ลบรูปนี้ออกจากสาขาใช่หรือไม่? รูปจะหายจากหน้าเว็บทันที")) return;
    busyRef.current = true;
    setBusy("กำลังลบรูป...");
    setError("");
    try {
      await deleteBranchImage(branchId, img.id);
      onChange({ ...branch, images: images.filter((x) => x.id !== img.id) });
      onNotice("ลบรูปแล้ว");
    } catch (err) {
      setError(branchErrorText(err, "ลบรูปไม่สำเร็จ"));
      // 404 = รูปถูกลบไปแล้ว (อีกแท็บ/อีกคน) → โหลดรายการจริงมาแสดง
      if (err?.status === 404) onStale();
    } finally {
      busyRef.current = false;
      setBusy("");
    }
  }

  return (
    <EditCard
      title="รูปภาพ"
      editing={deleting}
      onToggle={() => setDeleting((d) => !d)}
      disabled={Boolean(busy)}
      error={error}
      footer={busy && <span className="bedit-muted">{busy}</span>}
    >
      {images.length === 0 ? (
        <p className="bedit-muted">ยังไม่มีรูปของสาขานี้</p>
      ) : (
        <div className="bedit-thumbs">
          {images.map((img) => (
            <figure key={img.id} className="bedit-thumb">
              <ImageWithFallback src={img.image_url} alt={img.caption || branch.name} />
              {deleting && (
                <button type="button" className="bedit-thumb__remove" onClick={() => remove(img)} disabled={Boolean(busy)} aria-label="ลบรูปนี้">
                  <IconTrash width={16} height={16} />
                </button>
              )}
            </figure>
          ))}
        </div>
      )}

      {/* ภาพเขียน "ตัวอย่างห้องพัก" (ก็อปมาจากหน้าห้อง) และบอกแค่ JPG/PNG — แก้เป็นรูปสาขา + ชนิดไฟล์ที่ backend รับจริง */}
      <button
        type="button"
        className="bedit-dropzone"
        disabled={Boolean(busy)}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <IconUpload width={24} height={24} />
        <strong>คลิกเพื่ออัปโหลดรูปสาขา</strong>
        <small>รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 5MB</small>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </EditCard>
  );
}
