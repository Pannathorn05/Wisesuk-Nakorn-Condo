import { useEffect, useId, useRef, useState } from "react";
import { IconUpload } from "../../../components/icons/index";
import { SLIP_TYPES, validateSlip } from "../utils/paymentForm";

// กรอบอัปโหลดสลิปเส้นประ (ภาพ 40) — คลิกหรือลากไฟล์มาวาง · ตรวจชนิด/ขนาดก่อนรับ (Gap 10) · แสดงรูปตัวอย่าง + เปลี่ยนไฟล์
export function SlipUpload({ file, onChange, error, disabled }) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!file || typeof URL.createObjectURL !== "function") {
      setPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function accept(next) {
    if (!next) return;
    const msg = validateSlip(next);
    setLocalError(msg);
    if (!msg) onChange(next);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (!disabled) accept(e.dataTransfer.files?.[0]);
  }

  const shownError = localError || error;

  return (
    <div className="bk-field">
      <label className="bk-field__label" htmlFor={inputId}>
        อัปโหลดหลักฐานการโอนเงิน
      </label>
      <div
        className={`bk-upload ${dragging ? "is-dragging" : ""} ${shownError ? "has-error" : ""} ${file ? "has-file" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        {file ? (
          <>
            {preview && <img src={preview} alt="ตัวอย่างสลิป" className="bk-upload__preview" />}
            <p className="bk-upload__name">{file.name}</p>
            <p className="bk-upload__hint">คลิกเพื่อเปลี่ยนไฟล์</p>
          </>
        ) : (
          <>
            <IconUpload width={32} height={32} />
            <p>คลิกเพื่ออัปโหลดสลิปการโอนเงิน</p>
            <p className="bk-upload__hint">รองรับ JPG, PNG, WEBP ขนาดไม่เกิน 5MB</p>
          </>
        )}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={SLIP_TYPES.join(",")}
          hidden
          disabled={disabled}
          onChange={(e) => {
            accept(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {shownError && <p className="bk-field__error">{shownError}</p>}
    </div>
  );
}
