import { useEffect, useRef, useState } from "react";
import { IconTrash, IconUpload } from "../../../components/icons";
import { ImageWithFallback } from "../../../components/common/ImageWithFallback";
import { validateImageFile } from "../../../utils/branchEdit";
import { EditCard } from "./EditCard";

// preview ไฟล์ที่ยังไม่อัปโหลด — สร้าง/คืน object URL ตามอายุ component กัน memory รั่ว
function PendingThumb({ file, onRemove, disabled }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <figure className="bedit-thumb is-pending">
      {url && <img src={url} alt={file.name} />}
      <figcaption>รออัปโหลด</figcaption>
      <button type="button" className="bedit-thumb__remove" onClick={onRemove} disabled={disabled} aria-label={`เอา ${file.name} ออก`}>
        <IconTrash width={16} height={16} />
      </button>
    </figure>
  );
}

// การ์ด "รูปภาพ" — FE-45
// prototype มีแค่ dropzone แต่สาขาจริงมีรูปอยู่แล้ว 15–45 รูป → แสดง grid + ลบได้ (ตาม Gap)
// การอัปโหลด/ลบจริงเกิดตอนกด "บันทึก" ท้ายหน้า · draft = { pending: File[], removed: string[] }
export function BranchImagesCard({ branch, draft, onDraftChange, error, disabled }) {
  const inputRef = useRef(null);
  const [fileError, setFileError] = useState("");
  const editing = Boolean(draft);
  const images = branch.images || [];
  const removed = new Set(draft?.removed || []);

  function toggle() {
    setFileError("");
    onDraftChange(editing ? null : { pending: [], removed: [] });
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    const bad = files.map((f) => [f, validateImageFile(f)]).filter(([, msg]) => msg);
    setFileError(bad.map(([f, msg]) => `${f.name}: ${msg}`).join(" · "));
    const good = files.filter((f) => !validateImageFile(f));
    if (good.length === 0) return;
    const base = draft || { pending: [], removed: [] };
    onDraftChange({ ...base, pending: [...base.pending, ...good] });
  }

  function toggleRemoved(id) {
    const next = removed.has(id) ? draft.removed.filter((x) => x !== id) : [...draft.removed, id];
    onDraftChange({ ...draft, removed: next });
  }

  return (
    <EditCard title="รูปภาพ" editing={editing} onToggle={toggle} disabled={disabled} error={error}>
      {images.length === 0 && !draft?.pending.length ? (
        <p className="bedit-muted">ยังไม่มีรูปของสาขานี้</p>
      ) : (
        <div className="bedit-thumbs">
          {images.map((img) => (
            <figure key={img.id} className={`bedit-thumb ${removed.has(img.id) ? "is-removed" : ""}`}>
              <ImageWithFallback src={img.image_url} alt={img.caption || branch.name} />
              {removed.has(img.id) && <figcaption>จะถูกลบ</figcaption>}
              {editing && (
                <button
                  type="button"
                  className="bedit-thumb__remove"
                  onClick={() => toggleRemoved(img.id)}
                  disabled={disabled}
                  aria-label={removed.has(img.id) ? "ยกเลิกการลบรูปนี้" : "ลบรูปนี้"}
                >
                  {removed.has(img.id) ? "↺" : <IconTrash width={16} height={16} />}
                </button>
              )}
            </figure>
          ))}
          {(draft?.pending || []).map((file, i) => (
            <PendingThumb
              key={`${file.name}-${i}`}
              file={file}
              disabled={disabled}
              onRemove={() => onDraftChange({ ...draft, pending: draft.pending.filter((_, j) => j !== i) })}
            />
          ))}
        </div>
      )}

      {/* ข้อความในภาพเขียน "ตัวอย่างห้องพัก" (ก็อปมาจากหน้าห้อง) — แก้เป็นรูปสาขา และบอกชนิดไฟล์ตามที่ backend รับจริง */}
      <button
        type="button"
        className="bedit-dropzone"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (!disabled) handleFiles(e.dataTransfer.files);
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
      {fileError && <p className="bedit-field__error">{fileError}</p>}
    </EditCard>
  );
}
