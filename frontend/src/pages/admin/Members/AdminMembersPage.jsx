import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAdminMembers } from "../../../hooks/useAdminMembers";
import { getCurrentUser } from "../../../utils/authStorage";
import { formatBookingDate } from "../../../utils/bookingFormat";
import { Pagination } from "../../../components/common/Pagination";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconClose, IconSearch } from "../../../components/icons/index";
import { MemberBookingsModal } from "./MemberBookingsModal";
import "../../superadmin/Staff/StaffPage.css";
import "../../superadmin/ActivityLogs/ActivityLogsPage.css";
import "./AdminMembersPage.css";
import { formatPhone } from "../../../utils/phone";

const SEARCH_DEBOUNCE_MS = 400;

function parsePage(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

// หน้าสมาชิกของ admin (prototype หน้า 53 ภาพ 69) — docs/task/frontend/15-admin-members.md FE-77…FE-80
// คอลัมน์ต่างจากภาพ (Gap 1–2): "วันเกิด" ไม่มี field → แสดง "วันที่สมัคร" แทน ·
// เบอร์ฉุกเฉิน/ความสัมพันธ์เป็นข้อมูลรายใบจอง → ย้ายไปอยู่ในการ์ดของ modal ประวัติการจอง
// ตัวกรองอยู่ใน URL (?search=&page=) แบบเดียวกับหน้า Activity Log
export function AdminMembersPage() {
  const [params, setParams] = useSearchParams();
  const search = (params.get("search") || "").trim();
  const page = parsePage(params.get("page"));
  const { members, meta, loading, error, refetch } = useAdminMembers({ search, page });
  const [selected, setSelected] = useState(null);
  const branchName = getCurrentUser()?.branch_name;

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  function updateParams(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    setParams(next);
  }

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return undefined;
    const t = setTimeout(() => updateParams({ search: trimmed, page: "" }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const clearSearch = () => {
    setSearchInput("");
    setParams(new URLSearchParams());
  };

  let body;
  if (loading) {
    body = (
      <div className="alog-skeleton">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} height="44px" radius="8px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดรายชื่อสมาชิกไม่สำเร็จ"}</p>
        <div className="alog-actions">
          <button type="button" className="btn btn-outline" onClick={refetch}>
            ลองใหม่
          </button>
          {search && (
            <button type="button" className="btn btn-outline" onClick={clearSearch}>
              ล้างคำค้น
            </button>
          )}
        </div>
      </div>
    );
  } else if (members.length === 0 && meta?.total_items > 0) {
    body = (
      <div className="state-box">
        <p>ไม่มีรายการในหน้านี้</p>
        <button type="button" className="btn btn-outline" onClick={() => updateParams({ page: "" })}>
          กลับไปหน้าแรก
        </button>
      </div>
    );
  } else if (members.length === 0) {
    body = search ? (
      <div className="state-box">
        <p>ไม่พบสมาชิกที่ตรงกับคำค้น</p>
        <button type="button" className="btn btn-outline" onClick={clearSearch}>
          ล้างคำค้น
        </button>
      </div>
    ) : (
      <div className="state-box">
        <p>ยังไม่มีสมาชิกในระบบ</p>
      </div>
    );
  } else {
    body = (
      <div className="alog-table__scroll">
        <table className="staff-table amb-table">
          <thead>
            <tr>
              <th>ชื่อ - นามสกุล</th>
              <th>เบอร์โทรศัพท์</th>
              <th>อีเมล</th>
              <th>วันที่สมัคร</th>
              <th>ประวัติการจอง</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m.id}>
                <td>{[m.first_name, m.last_name].filter(Boolean).join(" ") || "-"}</td>
                {/* สมาชิกจาก seed/OAuth มีเบอร์เป็นค่าว่าง (Gap 8) */}
                <td>{formatPhone(m.phone) || "-"}</td>
                <td>{m.email}</td>
                <td>{formatBookingDate(m.created_at)}</td>
                <td>
                  <button type="button" className="amb-history" onClick={() => setSelected(m)}>
                    ประวัติการจอง
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="staff-page">
      <div className="staff-page__head">
        <h1>สมาชิก</h1>
      </div>

      <div className="alog-panel amb-panel">
        {/* ภาพไม่มีช่องค้นหา แต่เป็นรายชื่อทั้งระบบที่จะโตขึ้นเรื่อย ๆ (Gap 7) */}
        <div className="alog-toolbar">
          <label className="alog-search">
            <IconSearch width={18} height={18} />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ค้นหาชื่อ นามสกุล อีเมล หรือเบอร์โทร"
              aria-label="ค้นหาสมาชิก"
            />
            {searchInput && (
              <button type="button" className="alog-search__clear" onClick={() => setSearchInput("")} aria-label="ล้างคำค้น">
                <IconClose width={16} height={16} />
              </button>
            )}
          </label>
        </div>
        {body}
      </div>

      {!loading && !error && meta?.total_pages > 1 && (
        <Pagination page={page} totalPages={meta.total_pages} onChange={(p) => updateParams({ page: p > 1 ? p : "" })} />
      )}

      {selected && <MemberBookingsModal key={selected.id} member={selected} branchName={branchName} onClose={() => setSelected(null)} />}
    </div>
  );
}
