import { useCallback, useEffect, useRef, useState } from "react";
import { useClickOutside } from "../../hooks/useClickOutside";
import { getMyNotifications, markAllNotificationsRead } from "../../api/meApi";
import { formatBookingDateTime } from "../../utils/bookingFormat";
import { IconBell } from "../../components/icons/index";

// กระดิ่งแจ้งเตือนข้างปุ่มชื่อ (ภาพ 21/23) — ภาพมีแค่ไอคอน ไม่มีภาพกล่องแจ้งเตือน
// จึงทำให้น้อยที่สุดจาก API ที่มีจริง: จุดตัวเลขยังไม่อ่าน (unread_count) + กล่องรายการล่าสุด
// เปิดกล่องแล้วทำเครื่องหมายอ่านทั้งหมด (POST /me/notifications/read {}) · โหลดไม่ได้ก็แค่ไม่แสดงตัวเลข ไม่ทำให้ header พัง
export function NotificationBell() {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ items: [], unread: 0, loaded: false, error: "" });

  const load = useCallback((signal) => {
    return getMyNotifications(signal)
      .then((res) => setData({ items: res.data?.items || [], unread: res.data?.unread_count || 0, loaded: true, error: "" }))
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setData((d) => ({ ...d, loaded: true, error: err?.message || "โหลดการแจ้งเตือนไม่สำเร็จ" }));
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  useClickOutside(ref, () => setOpen(false), open);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (!next) return;
    load().then(() => {
      // best-effort: อ่านไม่สำเร็จก็ยังเห็นรายการได้ แค่ตัวเลขจะยังอยู่
      markAllNotificationsRead()
        .then(() => setData((d) => ({ ...d, unread: 0 })))
        .catch(() => {});
    });
  }

  const badge = data.unread > 99 ? "99+" : String(data.unread);

  return (
    <div className="notif" ref={ref}>
      <button
        type="button"
        className="notif__btn"
        onClick={toggle}
        aria-expanded={open}
        aria-label={data.unread ? `การแจ้งเตือน ยังไม่อ่าน ${data.unread} รายการ` : "การแจ้งเตือน"}
      >
        <IconBell width={22} height={22} />
        {data.unread > 0 && <span className="notif__badge">{badge}</span>}
      </button>
      {open && (
        <div className="notif__panel" role="region" aria-label="การแจ้งเตือน">
          <p className="notif__title">การแจ้งเตือน</p>
          {data.error ? (
            <p className="notif__empty">
              {data.error}{" "}
              <button type="button" className="notif__retry" onClick={() => load()}>
                ลองใหม่
              </button>
            </p>
          ) : data.items.length === 0 ? (
            <p className="notif__empty">{data.loaded ? "ยังไม่มีการแจ้งเตือน" : "กำลังโหลด..."}</p>
          ) : (
            <ul className="notif__list">
              {data.items.map((n, i) => (
                <li key={`${n.id}-${i}`} className={n.read_at ? "" : "is-unread"}>
                  <strong>{n.title}</strong>
                  {n.body && <span>{n.body}</span>}
                  <time dateTime={n.created_at}>{formatBookingDateTime(n.created_at)}</time>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
