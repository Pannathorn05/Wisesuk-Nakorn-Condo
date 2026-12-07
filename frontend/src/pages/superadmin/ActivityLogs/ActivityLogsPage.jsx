import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useActivityLogs, ACTIVITY_ROLES } from "../../../hooks/useActivityLogs";
import { useAllBranches } from "../../../hooks/useAllBranches";
import {
  formatActionWithDetail,
  getActionChanges,
  getRoleLabel,
  formatActivityTime,
  makeBranchNamer,
} from "../../../utils/activityLog";
import { FilterDropdown } from "../../../components/common/FilterDropdown";
import { Pagination } from "../../../components/common/Pagination";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconCheck, IconClose, IconSearch } from "../../../components/icons/index";
import "../Staff/StaffPage.css";
import "./ActivityLogsPage.css";

const SEARCH_DEBOUNCE_MS = 400;

// page ใน URL ที่ไม่ใช่จำนวนเต็มบวก (?page=0, ?page=abc) แก้เป็น 1 ก่อนยิง — ไม่ปล่อยให้เจอ 400 จาก backend
function parsePage(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

// dropdown สาขาตามภาพ 58 (ขวา) — "ทุกสาขา" = ไม่ส่ง branch_id
// โหลดรายชื่อสาขาไม่ได้ก็ยังใช้ "ทุกสาขา" ได้ ไม่ทำให้ทั้งหน้าพัง
// รายชื่อสาขารับมาจากหน้าแม่ (ใช้ร่วมกับการแปลง branch_id ใน detail เป็นชื่อสาขา — ยิง API ครั้งเดียว)
function BranchFilter({ value, onChange, branchState }) {
  const { branches, loading, error, refetch } = branchState;
  const current = branches.find((b) => b.id === value);
  const label = value ? current?.name || value : "ทุกสาขา";
  const options = [{ value: "", label: "ทุกสาขา" }, ...branches.map((b) => ({ value: b.id, label: b.name }))];

  return (
    <div className="alog-branch">
      <FilterDropdown label={label}>
        {({ close }) => (
          <>
            {options.map((o) => (
              <button
                type="button"
                key={o.value || "__all__"}
                className={`filter-dropdown__option ${o.value === value ? "is-selected" : ""}`}
                role="option"
                aria-selected={o.value === value}
                onClick={() => {
                  onChange(o.value);
                  close();
                }}
              >
                <IconCheck width={16} height={16} />
                {o.label}
              </button>
            ))}
            {loading && (
              <div className="filter-dropdown__loading">
                <Skeleton height="1.25rem" />
                <Skeleton height="1.25rem" />
              </div>
            )}
            {!loading && error && (
              <div className="filter-dropdown__empty">
                โหลดรายชื่อสาขาไม่สำเร็จ{" "}
                <button type="button" className="alog-link-btn" onClick={refetch}>
                  ลองใหม่
                </button>
              </div>
            )}
          </>
        )}
      </FilterDropdown>
    </div>
  );
}

// dropdown บทบาท — "ทุกบทบาท" = ไม่ส่ง actor_role · รูปแบบเดียวกับ BranchFilter
function RoleFilter({ value, onChange }) {
  const options = [{ value: "", label: "ทุกบทบาท" }, ...ACTIVITY_ROLES.map((r) => ({ value: r, label: getRoleLabel(r) }))];
  const label = options.find((o) => o.value === value)?.label || "ทุกบทบาท";
  return (
    <div className="alog-branch alog-role">
      <FilterDropdown label={label}>
        {({ close }) =>
          options.map((o) => (
            <button
              type="button"
              key={o.value || "__all__"}
              className={`filter-dropdown__option ${o.value === value ? "is-selected" : ""}`}
              role="option"
              aria-selected={o.value === value}
              onClick={() => {
                onChange(o.value);
                close();
              }}
            >
              <IconCheck width={16} height={16} />
              {o.label}
            </button>
          ))
        }
      </FilterDropdown>
    </div>
  );
}

// บรรทัดล่างใต้ชื่อผู้กระทำ: "Admin · บางแค" / "Superadmin" / "สมาชิก · บางแค"
// actor_role เป็น null เฉพาะ login ไม่สำเร็จด้วยอีเมลที่ไม่มีในระบบ
function actorSubtitle(log) {
  return [log.actor_role ? getRoleLabel(log.actor_role) : "", log.branch_name].filter(Boolean).join(" · ");
}

// หน้า Activity Log (prototype หน้า 45 ภาพ 58) — docs/task/frontend/10-superadmin-activity-logs.md FE-47…FE-51
// ตัวกรองทั้งหมดอยู่ใน URL (?role=&branch_id=&search=&page=) รีเฟรช/แชร์ลิงก์/กด back แล้วได้ผลเดิม
export function ActivityLogsPage() {
  const [params, setParams] = useSearchParams();
  // role แปลก ๆ ใน URL (?role=abc) ถือเป็นทุกบทบาท — ไม่ปล่อยให้เจอ 400 จาก backend
  const role = ACTIVITY_ROLES.includes(params.get("role")) ? params.get("role") : "";
  const branchId = params.get("branch_id") || "";
  const search = (params.get("search") || "").trim();
  const page = parsePage(params.get("page"));

  const { logs, meta, loading, error, refetch } = useActivityLogs({ role, branchId, search, page });
  const branchState = useAllBranches();
  const branchName = makeBranchNamer(branchState.branches);

  // ช่องพิมพ์แยกจาก URL เพื่อ debounce — ยิง request เฉพาะเมื่อหยุดพิมพ์
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]); // กด back แล้วช่องค้นหาต้องตามค่าใน URL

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

  const hasFilter = Boolean(role || branchId || search);
  const clearFilters = () => {
    setSearchInput("");
    setParams(new URLSearchParams());
  };

  let body;
  if (loading) {
    body = (
      <div className="alog-skeleton">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height="44px" radius="8px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดประวัติการใช้งานไม่สำเร็จ"}</p>
        <div className="alog-actions">
          <button type="button" className="btn btn-outline" onClick={refetch}>
            ลองใหม่
          </button>
          {/* 400 จากตัวกรองผิดรูปแบบใน URL (เช่น ?branch_id=abc) ลองใหม่กี่ครั้งก็พัง ต้องมีทางล้าง */}
          {hasFilter && (
            <button type="button" className="btn btn-outline" onClick={clearFilters}>
              ล้างตัวกรอง
            </button>
          )}
        </div>
      </div>
    );
  } else if (logs.length === 0 && meta?.total_items > 0) {
    // เปิดลิงก์หน้าเกินจำนวนที่มี (เช่น ?page=99)
    body = (
      <div className="state-box">
        <p>ไม่มีรายการในหน้านี้</p>
        <button type="button" className="btn btn-outline" onClick={() => updateParams({ page: "" })}>
          กลับไปหน้าแรก
        </button>
      </div>
    );
  } else if (logs.length === 0) {
    body = hasFilter ? (
      <div className="state-box">
        <p>ไม่พบรายการที่ตรงกับคำค้นหรือสาขาที่เลือก</p>
        <button type="button" className="btn btn-outline" onClick={clearFilters}>
          ล้างตัวกรอง
        </button>
      </div>
    ) : (
      <div className="state-box">
        <p>ยังไม่มีประวัติการใช้งาน</p>
      </div>
    );
  } else {
    body = (
      <div className="alog-table__scroll">
        <table className="staff-table alog-table">
          <thead>
            <tr>
              <th>รหัส / เวลา</th>
              <th>ผู้ใช้งาน</th>
              <th>การกระทำ</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>
                  {/* ภาพใช้ "LOG-2914" ตัวใหญ่ — id จริงเป็น log-004 แปลงแค่ตอนแสดงผล */}
                  <strong>{log.id.toUpperCase()}</strong>
                  <small>{formatActivityTime(log.created_at)}</small>
                </td>
                <td>
                  <strong>{log.actor_name || "ไม่ทราบผู้ใช้"}</strong>
                  {actorSubtitle(log) && <small>{actorSubtitle(log)}</small>}
                </td>
                <td>
                  {formatActionWithDetail(log, branchName)}
                  {/* ค่าที่เปลี่ยน (detail.changes) เป็นบรรทัดรอง — log ที่ไม่มีก็ไม่มีบรรทัดนี้ */}
                  {getActionChanges(log) && <small className="alog-changes">{getActionChanges(log)}</small>}
                </td>
                {/* ภาพก็อป "LOG-2914" มาใส่คอลัมน์นี้ผิด — ใช้ ip_address จริง */}
                <td>{log.ip_address || "-"}</td>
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
        <h1>Activity Log</h1>
      </div>

      <div className="alog-panel">
        <div className="alog-toolbar">
          <label className="alog-search">
            <IconSearch width={18} height={18} />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ค้นหาชื่อผู้ใช้งาน สาขา หรือรหัสรายการ (เช่น bkg-012)"
              aria-label="ค้นหาประวัติการใช้งาน"
            />
            {searchInput && (
              <button type="button" className="alog-search__clear" onClick={() => setSearchInput("")} aria-label="ล้างคำค้น">
                <IconClose width={16} height={16} />
              </button>
            )}
          </label>
          <RoleFilter value={role} onChange={(r) => updateParams({ role: r, page: "" })} />
          <BranchFilter value={branchId} branchState={branchState} onChange={(id) => updateParams({ branch_id: id, page: "" })} />
        </div>
        {body}
      </div>

      {!loading && !error && meta?.total_pages > 1 && (
        <Pagination page={page} totalPages={meta.total_pages} onChange={(p) => updateParams({ page: p > 1 ? p : "" })} />
      )}
    </div>
  );
}
