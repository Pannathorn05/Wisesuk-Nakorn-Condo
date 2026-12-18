import { useEffect, useState } from "react";
import { fetchSlip } from "../api/bookingApi";

// โหลดรูปสลิปพร้อม token แล้วแปลงเป็น object URL ให้ <img src> / ลิงก์เปิดแท็บใหม่ใช้
// status: "idle" (ไม่มี slip_url) · "loading" · "ready" (มี src) · "missing" (ลิงก์แบบเดิม/ไม่พบไฟล์/ไม่มีสิทธิ์) · "error" (เน็ต/เซิร์ฟเวอร์)
// revoke object URL ตอนเปลี่ยนสลิปหรือปิด modal กันหน่วยความจำค้าง
export function useSlipImage(slipUrl) {
  const [state, setState] = useState({ status: slipUrl ? "loading" : "idle", src: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!slipUrl) {
      setState({ status: "idle", src: null });
      return undefined;
    }
    const controller = new AbortController();
    let objectUrl = null;
    setState({ status: "loading", src: null });

    fetchSlip(slipUrl, controller.signal)
      .then((blob) => {
        if (!blob) return setState({ status: "missing", src: null });
        objectUrl = URL.createObjectURL(blob);
        setState({ status: "ready", src: objectUrl });
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        const missing = err?.status === 404 || err?.status === 403;
        setState({ status: missing ? "missing" : "error", src: null });
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [slipUrl, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}
