import { useEffect, useRef, useState } from "react";
import { deleteAvatar, uploadAvatar } from "../../api/meApi";
import { setTokens } from "../../utils/authStorage";
import { IMAGE_ACCEPT, validateImageFile } from "../../utils/imageUpload";
import { IconCamera, IconTrash } from "../icons/index";
import { apiErrorText } from "../../utils/apiErrorText";
import { avatarInitial } from "../../utils/userDisplay";
import { ProfileDialog } from "./ProfileDialog";
import "./ProfileAvatar.css";

// รูปโปรไฟล์วงกลมในการ์ดซ้าย (ภาพ 25) + ปุ่มกล้องมุมขวาล่าง (FE-103) + ดูตัวอย่างก่อนยืนยัน (FE-105)
// - มี avatar_url → แสดงรูป · ไม่มี / โหลดไม่ได้ → ตัวอักษรแรกของชื่อ
// - ส่ง onChanged มา = เปลี่ยนรูปได้: เลือกไฟล์ → ตรวจชนิด/ขนาด (ผิด → ข้อความใต้รูป)
//   → หน้าต่างตัวอย่างวงกลมแบบที่จะแสดงจริง → กด "ยืนยันเปลี่ยนรูป" ถึงยิง POST /me/avatar
//   สำเร็จ → ปิดหน้าต่าง + อัปเดต user ในหน้าและ authStorage · พัง → ข้อความในหน้าต่าง ลองใหม่/ยกเลิกได้ รูปเดิมไม่เปลี่ยน
// - มีรูปอยู่ → ลิงก์ "ลบรูปโปรไฟล์" ใต้รูป → หน้าต่างยืนยัน → DELETE /me/avatar (backend 97c8278)
//   สำเร็จ → กลับเป็นตัวอักษรแรก ทั้งการ์ดและปุ่มชื่อใน header (ผ่าน setTokens เหมือนตอนอัปโหลด)
export function ProfileAvatar({ user, onChanged }) {
  const inputRef = useRef(null);
  const [pending, setPending] = useState(null); // { file, url } = รูปที่เลือกรอยืนยัน
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(""); // ไฟล์ไม่ผ่านการตรวจ (แสดงใต้รูป)
  const [uploadError, setUploadError] = useState(""); // อัปโหลดไม่สำเร็จ (แสดงในหน้าต่าง)
  const [imgFailed, setImgFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // รูปใหม่จาก backend → ลองโหลดใหม่ (รูปเดิมอาจเคยโหลดไม่ได้)
  useEffect(() => setImgFailed(false), [user?.avatar_url]);

  // คืนหน่วยความจำของ object URL เมื่อเปลี่ยนรูปตัวอย่างหรือออกจากหน้า
  useEffect(() => {
    if (!pending) return undefined;
    return () => URL.revokeObjectURL(pending.url);
  }, [pending]);

  function openPicker() {
    inputRef.current?.click();
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // เลือกไฟล์เดิมซ้ำได้
    if (!file || uploading) return;

    const invalid = validateImageFile(file);
    if (invalid) {
      // กด "เลือกรูปอื่น" ในหน้าต่างแล้วได้ไฟล์ผิด → แจ้งในหน้าต่าง (ใต้รูปถูกหน้าต่างบังอยู่) และคงรูปตัวอย่างเดิมไว้
      if (pending) setUploadError(invalid);
      else setError(invalid);
      return;
    }
    setError("");
    setUploadError("");
    setPending({ file, url: URL.createObjectURL(file) });
  }

  function cancel() {
    if (uploading) return;
    setPending(null);
    setUploadError("");
  }

  async function confirm() {
    if (!pending || uploading) return;
    setUploadError("");
    setUploading(true);
    try {
      const res = await uploadAvatar(pending.file);
      setTokens({ user: res.data }); // คง store เดิมของ "จดจำฉัน"
      setPending(null);
      onChanged(res.data);
    } catch (err) {
      setUploadError(apiErrorText(err, {}, "เปลี่ยนรูปโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      setUploading(false);
    }
  }

  function askDelete() {
    setError("");
    setDeleteError("");
    setConfirmingDelete(true);
  }

  function cancelDelete() {
    if (deleting) return;
    setConfirmingDelete(false);
    setDeleteError("");
  }

  async function confirmDelete() {
    if (deleting) return;
    setDeleteError("");
    setDeleting(true);
    try {
      const res = await deleteAvatar();
      setTokens({ user: res.data });
      setConfirmingDelete(false);
      onChanged(res.data);
    } catch (err) {
      setDeleteError(apiErrorText(err, {}, "ลบรูปโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      setDeleting(false);
    }
  }

  const src = (!imgFailed && user?.avatar_url) || "";
  const busy = uploading || deleting;

  return (
    <div className="profile-avatar">
      {/* frame = วงกลม + ปุ่มกล้อง · ปุ่มกล้องยึดกับวงกลมเท่านั้น ไม่ทับลิงก์ลบ/ข้อความใต้รูป */}
      <div className="profile-avatar__frame">
        <div className="profile-card__avatar" aria-hidden="true">
          {src ? (
            <img src={src} alt="" onError={() => setImgFailed(true)} referrerPolicy="no-referrer" />
          ) : (
            avatarInitial(user)
          )}
        </div>

        {onChanged && (
          <>
            <button
              type="button"
              className="profile-avatar__camera"
              onClick={openPicker}
              disabled={busy}
              aria-label="เปลี่ยนรูปโปรไฟล์"
              title="เปลี่ยนรูปโปรไฟล์ (JPG, PNG, WEBP ไม่เกิน 5MB)"
            >
              <IconCamera width={18} height={18} />
            </button>
            <input
              ref={inputRef}
              type="file"
              accept={IMAGE_ACCEPT}
              hidden
              onChange={handleFile}
              aria-label="เลือกไฟล์รูปโปรไฟล์"
            />
          </>
        )}
      </div>

      {/* ใช้ avatar_url (ไม่ใช่ src) — รูปโหลดไม่ขึ้นแต่ยังมีค่าอยู่ ก็ต้องลบได้ */}
      {onChanged && user?.avatar_url && (
        <button type="button" className="profile-avatar__delete" onClick={askDelete} disabled={busy}>
          <IconTrash width={14} height={14} aria-hidden="true" />
          ลบรูปโปรไฟล์
        </button>
      )}

      <p className={`profile-avatar__status ${error ? "is-error" : ""}`} role={error ? "alert" : "status"}>
        {error}
      </p>

      {pending && (
        <AvatarPreviewDialog
          url={pending.url}
          uploading={uploading}
          error={uploadError}
          onConfirm={confirm}
          onCancel={cancel}
          onPickAnother={openPicker}
        />
      )}

      {confirmingDelete && (
        <ProfileDialog
          title="ลบรูปโปรไฟล์"
          text="ลบแล้วจะแสดงเป็นตัวอักษรแรกของชื่อแทน อัปโหลดรูปใหม่ได้ทุกเมื่อ"
          busy={deleting}
          error={deleteError}
          confirmLabel="ยืนยันลบรูป"
          busyLabel="กำลังลบ..."
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
        />
      )}
    </div>
  );
}

// หน้าต่างตัวอย่างรูปใหม่ — วงกลมตัดภาพแบบเดียวกับที่จะแสดงจริง
function AvatarPreviewDialog({ url, uploading, error, onConfirm, onCancel, onPickAnother }) {
  return (
    <ProfileDialog
      title="ตัวอย่างรูปโปรไฟล์ใหม่"
      text="รูปจะแสดงเป็นวงกลมแบบนี้ ตรวจสอบก่อนกดยืนยัน"
      busy={uploading}
      error={error}
      confirmLabel="ยืนยันเปลี่ยนรูป"
      busyLabel="กำลังอัปโหลด..."
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <div className={`avatar-preview__circle ${uploading ? "is-uploading" : ""}`}>
        <img src={url} alt="ตัวอย่างรูปโปรไฟล์ใหม่" />
      </div>
      <button type="button" className="avatar-preview__another" onClick={onPickAnother} disabled={uploading}>
        เลือกรูปอื่น
      </button>
    </ProfileDialog>
  );
}
