import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAdminBookings } from "../../../hooks/useAdminBookings";
import { Pagination } from "../../../components/common/Pagination";
import { Skeleton } from "../../../components/common/Skeleton";
import {
  getBookingStatus,
  getStayTypeLabel,
  formatBookingDate,
  formatBookingAmount,
} from "../../../utils/bookingFormat";
import { SlipModal } from "./SlipModal";
import { ManageBookingModal } from "./ManageBookingModal";
import "../../superadmin/Staff/StaffPage.css";
import "../../../components/admin/BookingStatus.css";
import "./AdminBookingsPage.css";

// แท็บสถานะตาม enum จริง (Gap 1) — prototype มีแท็บ "ปฏิเสธ" แต่ backend ไม่มีสถานะนี้ (status=rejected → 400)
// และการปฏิเสธส่งใบกลับไป pending_payment จึงห้ามใช้ pending_payment แทน "ปฏิเสธ"
// ป้าย "อนุมัติแล้ว" ตามภาพ 61 (badge ในตารางยังเป็น "อนุมัติ" ตามภาพ — Gap 9)
const STATUS_TABS = [
  { value: "all", label: "ทั้งหมด" },
  { value: "pending_payment", label: "รอชำระเงิน" },
  { value: "awaiting_review", label: "รอตรวจสอบ" },
  { value: "approved", label: "อนุมัติแล้ว" },
  { value: "cancelled", label: "ยกเลิก" },
];

const STAY_TABS = [
  { value: "", label: "ทุกประเภท" },
  { value: "daily", label: "รายวัน" },
  { value: "monthly", label: "รายเดือน" },
];

const NOTICE_MS = 4000;

// ค่าใน URL ที่ไม่รู้จัก (?status=rejected, ?page=abc) แก้เป็นค่าเริ่มต้นก่อนยิง ไม่ปล่อยให้เจอ 400
function parseStatus(raw) {
  return STATUS_TABS.some((t) => t.value === raw) ? raw : "all";
}
function parseStayType(raw) {
  return STAY_TABS.some((t) => t.value === raw) ? raw : "";
}
function parsePage(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function Segmented({ label, tabs, value, onChange }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          type="button"
          key={t.value || "__all__"}
          role="tab"
          aria-selected={t.value === value}
          className={`segmented__btn ${t.value === value ? "is-active" : ""}`}
          onClick={() => onChange(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

// หน้าจัดการการจองของ admin (prototype หน้า 47 ภาพ 61) — docs/task/frontend/12-admin-bookings.md FE-57…FE-63
// ตัวกรองอยู่ใน URL (?status=&stay_type=&page=) รีโหลด/กด back แล้วได้ผลเดิม · ไม่ส่ง branch_id (backend จำกัดสาขาเอง)
export function AdminBookingsPage() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get("status"));
  const stayType = parseStayType(params.get("stay_type"));
  const page = parsePage(params.get("page"));

  const { bookings, meta, loading, error, refetch } = useAdminBookings({ status, stayType, page });

  const [slipBooking, setSlipBooking] = useState(null);
  const [manageId, setManageId] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), NOTICE_MS);
    return () => clearTimeout(t);
  }, [notice]);

  // เปลี่ยนตัวกรองแล้วกลับหน้า 1 เสมอ (Gap 2) · ค่าเริ่มต้นไม่ใส่ใน URL ให้ลิงก์สั้น
  function updateParams(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v && v !== "all" ? next.set(k, String(v)) : next.delete(k)));
    setParams(next);
  }

  const hasFilter = status !== "all" || Boolean(stayType);
  const clearFilters = () => setParams(new URLSearchParams());

  let body;
  if (loading) {
    body = (
      <div className="abk-skeleton">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height="44px" radius="8px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดรายการจองไม่สำเร็จ"}</p>
        <div className="abk-state-actions">
          <button type="button" className="btn btn-outline" onClick={refetch}>
            ลองใหม่
          </button>
          {hasFilter && (
            <button type="button" className="btn btn-outline" onClick={clearFilters}>
              ล้างตัวกรอง
            </button>
          )}
        </div>
      </div>
    );
  } else if (bookings.length === 0 && meta?.total_items > 0) {
    body = (
      <div className="state-box">
        <p>ไม่มีรายการในหน้านี้</p>
        <button type="button" className="btn btn-outline" onClick={() => updateParams({ page: "" })}>
          กลับไปหน้าแรก
        </button>
      </div>
    );
  } else if (bookings.length === 0) {
    body = hasFilter ? (
      <div className="state-box">
        <p>ไม่มีรายการที่ตรงกับตัวกรอง</p>
        <button type="button" className="btn btn-outline" onClick={clearFilters}>
          ล้างตัวกรอง
        </button>
      </div>
    ) : (
      <div className="state-box">
        <p>ยังไม่มีรายการจอง</p>
      </div>
    );
  } else {
    body = (
      <div className="abk-table__scroll">
        <table className="staff-table abk-table">
          <thead>
            <tr>
              <th>รหัส</th>
              <th>สมาชิก</th>
              <th>ประเภท</th>
              <th>ห้อง</th>
              <th>วันที่จอง</th>
              <th>ราคา</th>
              <th>สลิป</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => {
              const s = getBookingStatus(b.status);
              return (
                <tr key={b.id}>
                  <td>{b.code}</td>
                  <td>{b.member_name || "-"}</td>
                  <td>{getStayTypeLabel(b.stay_type)}</td>
                  <td>{b.room_number || "-"}</td>
                  <td>{formatBookingDate(b.created_at)}</td>
                  <td>{formatBookingAmount(b.total_amount)}</td>
                  <td>
                    {/* backend ไม่แนบ latest_payment ให้ใบ pending_payment และใบที่ไม่เคยจ่าย — ไม่มีลิงก์ตาย (Gap 3) */}
                    {b.latest_payment ? (
                      <button type="button" className="booking-slip-link" onClick={() => setSlipBooking(b)}>
                        ดูสลิป
                      </button>
                    ) : (
                      <span className="abk-none">-</span>
                    )}
                  </td>
                  <td>
                    <span className={`booking-status booking-status--${s.tone}`}>{s.label}</span>
                  </td>
                  <td>
                    <button type="button" className="abk-manage-btn" onClick={() => setManageId(b.id)}>
                      จัดการ
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="staff-page">
      <div className="staff-page__head">
        <h1>จัดการการจอง</h1>
      </div>

      <div className="abk-filters">
        <Segmented
          label="กรองตามสถานะ"
          tabs={STATUS_TABS}
          value={status}
          onChange={(v) => updateParams({ status: v, page: "" })}
        />
        <Segmented
          label="กรองตามประเภท"
          tabs={STAY_TABS}
          value={stayType}
          onChange={(v) => updateParams({ stay_type: v, page: "" })}
        />
      </div>

      {notice && (
        <p className="abk-notice" role="status">
          {notice}
        </p>
      )}

      <div className="abk-panel">{body}</div>

      {!loading && !error && meta?.total_pages > 1 && (
        <Pagination page={page} totalPages={meta.total_pages} onChange={(p) => updateParams({ page: p > 1 ? p : "" })} />
      )}

      <SlipModal booking={slipBooking} onClose={() => setSlipBooking(null)} />
      <ManageBookingModal
        key={manageId || "closed"}
        bookingId={manageId}
        onClose={() => setManageId(null)}
        onChanged={refetch}
        onDone={(message) => {
          setManageId(null);
          setNotice(message);
          refetch();
        }}
      />
    </div>
  );
}
