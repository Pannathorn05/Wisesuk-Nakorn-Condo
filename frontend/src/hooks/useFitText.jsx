import { useLayoutEffect } from "react";

// ย่อขนาดตัวอักษรให้ข้อความอยู่บรรทัดเดียวพอดีกล่อง — ชื่อสั้นใช้ขนาดเต็มตาม CSS, ชื่อยาวค่อย ๆ เล็กลง
// element ต้องเป็น white-space: nowrap · ถ้าเล็กถึง minPx แล้วยังล้น CSS ควรตัดด้วย ellipsis
// คำนวณใหม่เมื่อข้อความเปลี่ยน กล่องเปลี่ยนขนาด (ResizeObserver) และเมื่อฟอนต์โหลดเสร็จ
export function useFitText(ref, text, { minPx = 14 } = {}) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    function fit() {
      el.style.fontSize = ""; // กลับไปขนาดเต็มจาก CSS ก่อนวัด
      const maxPx = parseFloat(getComputedStyle(el).fontSize);
      const available = el.clientWidth;
      const needed = el.scrollWidth;
      if (!available || needed <= available) return;
      const size = Math.max(minPx, Math.floor(maxPx * (available / needed) * 10) / 10);
      el.style.fontSize = `${size}px`;
    }

    fit();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    observer?.observe(el.parentElement || el);
    let cancelled = false;
    document.fonts?.ready?.then(() => !cancelled && fit());

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [ref, text, minPx]);
}
