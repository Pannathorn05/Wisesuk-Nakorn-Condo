import { useEffect, useRef, useState } from "react";
import { uploadAvatar } from "../../api/meApi";
import { setTokens } from "../../utils/authStorage";
import { IMAGE_ACCEPT, validateImageFile } from "../../utils/imageUpload";
import { IconCamera } from "../icons/index";
import { apiErrorText } from "../../utils/apiErrorText";
import { avatarInitial } from "../../utils/userDisplay";
import "./ProfileAvatar.css";

// รูปโปรไฟล์วงกลมในการ์ดซ้าย (ภาพ 25) + ปุ่มกล้องมุมขวาล่าง (FE-103)
// - มี avatar_url → แสดงรูป · ไม่มี / โหลดไม่ได้ → ตัวอักษรแรกของชื่อ
// - ส่ง onChanged มา = เปลี่ยนรูปได้: เลือกไฟล์ → ตรวจชนิด/ขนาด → พรีวิวทันที → POST /me/avatar
//   สำเร็จ → อัปเดต user ในหน้า + authStorage · พัง → กลับเป็นรูปเดิมและแสดงข้อความใต้รูป
export function ProfileAvatar({ user, onChanged }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  // รูปใหม่จาก backend → ลองโหลดใหม่ (รูปเดิมอาจเคยโหลดไม่ได้)
  useEffect(() => setImgFailed(false), [user?.avatar_url]);

  // คืนหน่วยความจำของ object URL เมื่อเปลี่ยนพรีวิวหรือออกจากหน้า
  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // เลือกไฟล์เดิมซ้ำได้ (เช่นหลังอัปโหลดพัง)
    if (!file || uploading) return;

    const invalid = validateImageFile(file);
    if (invalid) {
      setError(invalid);
      return;
    }

    setError("");
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const res = await uploadAvatar(file);
      setTokens({ user: res.data }); // คง store เดิมของ "จดจำฉัน"
      onChanged(res.data);
    } catch (err) {
      setError(apiErrorText(err, {}, "เปลี่ยนรูปโปรไฟล์ไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      setPreview("");
      setUploading(false);
    }
  }

  const src = preview || (!imgFailed && user?.avatar_url) || "";

  return (
    <div className="profile-avatar">
      <div className={`profile-card__avatar ${uploading ? "is-uploading" : ""}`} aria-hidden="true">
        {src ? (
          <img src={src} alt="" onError={() => !preview && setImgFailed(true)} referrerPolicy="no-referrer" />
        ) : (
          avatarInitial(user)
        )}
      </div>

      {onChanged && (
        <>
          <button
            type="button"
            className="profile-avatar__camera"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            aria-label="เปลี่ยนรูปโปรไฟล์"
            title="เปลี่ยนรูปโปรไฟล์ (JPG, PNG, WEBP ไม่เกิน 5MB)"
          >
            <IconCamera width={18} height={18} />
          </button>
          <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} hidden onChange={handleFile} aria-label="เลือกไฟล์รูปโปรไฟล์" />
        </>
      )}

      <p className={`profile-avatar__status ${error && !uploading ? "is-error" : ""}`} role={error ? "alert" : "status"}>
        {uploading ? "กำลังอัปโหลดรูป..." : error}
      </p>
    </div>
  );
}
