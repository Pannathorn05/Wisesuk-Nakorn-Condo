import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAdminRooms, useBranchRoomTypes } from "../../../hooks/useAdminRooms";
import { useBranchDetail } from "../../../hooks/useBranchDetail";
import { updateRoomStatus } from "../../../api/adminApi";
import { getCurrentUser } from "../../../utils/authStorage";
import { getStayTypeLabel } from "../../../utils/bookingFormat";
import { ROOM_STATUS_OPTIONS, getRoomStatusLabel, formatRoomPrice, roomPriceTitle } from "../../../utils/roomAdmin";
import { FilterDropdown } from "../../../components/common/FilterDropdown";
import { Pagination } from "../../../components/common/Pagination";
import { Skeleton } from "../../../components/common/Skeleton";
import { IconCheck, IconTrash } from "../../../components/icons/index";
import { RoomFormModal } from "./RoomFormModal";
import { ConfirmDeleteRoomModal } from "./ConfirmDeleteRoomModal";
import "../../superadmin/Staff/StaffPage.css";
import "./AdminRoomsPage.css";

const STAY_FILTERS = [
  { value: "", label: "ทุกประเภท" },
  { value: "daily", label: "รายวัน" },
  { value: "monthly", label: "รายเดือน" },
];

const NOTICE_MS = 5000;

function parseStayType(raw) {
  return STAY_FILTERS.some((f) => f.value === raw) ? raw : "";
}
function parsePage(raw) {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

function statusError(err) {
  if (err?.status === 404) return "ไม่พบห้องนี้ อาจถูกลบไปแล้วหรือไม่ได้อยู่ในสาขาของคุณ";
  return err?.message || "เปลี่ยนสถานะไม่สำเร็จ กรุณาลองใหม่";
}

// หน้าจัดการห้องพักของ admin (prototype หน้า 47–48 ภาพ 62–64) — docs/task/frontend/13-admin-rooms.md FE-64…FE-70
// ตัวกรองอยู่ใน URL (?stay_type=&page=) · ไม่ส่ง branch_id (backend จำกัดสาขาเอง)
export function AdminRoomsPage() {
  const [params, setParams] = useSearchParams();
  const stayType = parseStayType(params.get("stay_type"));
  const page = parsePage(params.get("page"));

  const user = getCurrentUser();
  const { rooms, meta, loading, error, refetch } = useAdminRooms({ stayType, page });
  // ค่าตั้งต้นของฟอร์ม (ค่าน้ำ/ไฟ, จำนวนอาคาร) — โหลดไม่ได้ก็ยังใช้หน้านี้ได้ ฟอร์มแค่ไม่มีค่าเติมให้
  const { branch } = useBranchDetail(user?.branch_id);
  const { roomTypes } = useBranchRoomTypes(user?.branch_id);

  // สถานะที่เปลี่ยนสำเร็จแล้วในหน้านี้ (ไม่ต้องโหลดตารางใหม่ทั้งหน้า) · ล้างทิ้งเมื่อได้รายการชุดใหม่จาก backend
  const [statusOverrides, setStatusOverrides] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState(null); // { text, tone }
  const [formRoom, setFormRoom] = useState(undefined); // undefined = ปิด · null = เพิ่ม · Room = แก้ไข
  const [deleteTarget, setDeleteTarget] = useState(null);

  // meta เป็น object เดิมจนกว่าจะได้ response ใหม่ (rooms ว่างเป็น [] ใหม่ทุก render จึงใช้เป็น dep ไม่ได้)
  useEffect(() => setStatusOverrides({}), [meta]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(t);
  }, [notice]);

  function updateParams(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    setParams(next);
  }
  const clearFilters = () => setParams(new URLSearchParams());

  // FE-65: เลือกแล้วยิงทันทีตามภาพ 62 ③ · ระหว่างยิง disable dropdown ของแถวนั้น · พังแล้วคืนค่าเดิม
  async function changeStatus(room, status) {
    if (savingId) return;
    const prev = statusOverrides[room.id] ?? room.status;
    if (status === prev) return;
    setSavingId(room.id);
    setStatusOverrides((o) => ({ ...o, [room.id]: status }));
    try {
      await updateRoomStatus(room.id, status);
      setNotice({ text: `ห้อง ${room.room_number} เปลี่ยนเป็น "${getRoomStatusLabel(status)}" แล้ว`, tone: "success" });
    } catch (err) {
      setStatusOverrides((o) => ({ ...o, [room.id]: prev }));
      setNotice({ text: `ห้อง ${room.room_number}: ${statusError(err)}`, tone: "error" });
    } finally {
      setSavingId(null);
    }
  }

  const currentFilter = STAY_FILTERS.find((f) => f.value === stayType);

  let body;
  if (loading) {
    body = (
      <div className="arm-skeleton">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} height="44px" radius="8px" />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <div className="state-box" role="alert">
        <p>{error.message || "โหลดรายการห้องไม่สำเร็จ"}</p>
        <div className="arm-state-actions">
          <button type="button" className="btn btn-outline" onClick={refetch}>
            ลองใหม่
          </button>
          {stayType && (
            <button type="button" className="btn btn-outline" onClick={clearFilters}>
              ล้างตัวกรอง
            </button>
          )}
        </div>
      </div>
    );
  } else if (rooms.length === 0 && meta?.total_items > 0) {
    body = (
      <div className="state-box">
        <p>ไม่มีรายการในหน้านี้</p>
        <button type="button" className="btn btn-outline" onClick={() => updateParams({ page: "" })}>
          กลับไปหน้าแรก
        </button>
      </div>
    );
  } else if (rooms.length === 0) {
    body = stayType ? (
      <div className="state-box">
        <p>ไม่มีห้อง{currentFilter.label}</p>
        <button type="button" className="btn btn-outline" onClick={clearFilters}>
          ล้างตัวกรอง
        </button>
      </div>
    ) : (
      <div className="state-box">
        <p>ยังไม่มีห้องพัก</p>
        <button type="button" className="btn btn-outline" onClick={() => setFormRoom(null)}>
          + เพิ่มห้อง
        </button>
      </div>
    );
  } else {
    body = (
      <div className="arm-table__scroll">
        <table className="staff-table arm-table">
          <thead>
            <tr>
              <th>เลขห้อง</th>
              <th>ประเภท</th>
              <th>อาคาร</th>
              <th>ชั้น</th>
              <th>ราคา</th>
              <th>สถานะ</th>
              <th>การจัดการ</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id}>
                <td>{r.room_number}</td>
                <td>{getStayTypeLabel(r.stay_type)}</td>
                <td>{r.building || "-"}</td>
                <td>{r.floor ?? "-"}</td>
                <td title={roomPriceTitle(r.stay_type)}>{formatRoomPrice(r.price, r.stay_type)}</td>
                <td>
                  {/* Gap 8: <select> จัดสไตล์ใกล้ภาพ — เข้าถึงด้วยคีย์บอร์ด/มือถือได้ดีกว่า dropdown ทำเอง */}
                  <select
                    className="arm-status"
                    aria-label={`สถานะห้อง ${r.room_number}`}
                    value={statusOverrides[r.id] ?? r.status}
                    disabled={savingId === r.id}
                    onChange={(e) => changeStatus(r, e.target.value)}
                  >
                    {ROOM_STATUS_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <div className="arm-actions">
                    {/* ส่งสถานะล่าสุดที่เพิ่งเปลี่ยนในหน้านี้ไปด้วย — PUT แทนที่ทั้งชุด ถ้าส่งสถานะเก่า
                        ห้องที่เพิ่งตั้งเป็น "มีผู้เช่า" จะถูกเขียนทับกลับเป็นค่าเดิมทันทีที่กดบันทึก (Gap 3) */}
                    <button type="button" className="arm-edit" onClick={() => setFormRoom({ ...r, status: statusOverrides[r.id] ?? r.status })}>
                      แก้ไข
                    </button>
                    <button type="button" className="arm-delete" onClick={() => setDeleteTarget(r)} aria-label={`ลบห้อง ${r.room_number}`}>
                      <IconTrash width={18} height={18} />
                    </button>
                  </div>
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
        <h1>จัดการห้องพัก</h1>
      </div>

      <div className="arm-toolbar">
        <div className="arm-filter">
          <FilterDropdown label={currentFilter.label}>
            {({ close }) =>
              STAY_FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.value || "__all__"}
                  className={`filter-dropdown__option ${f.value === stayType ? "is-selected" : ""}`}
                  role="option"
                  aria-selected={f.value === stayType}
                  onClick={() => {
                    updateParams({ stay_type: f.value, page: "" });
                    close();
                  }}
                >
                  <IconCheck width={16} height={16} />
                  {f.label}
                </button>
              ))
            }
          </FilterDropdown>
        </div>
        <button type="button" className="arm-add" onClick={() => setFormRoom(null)}>
          + เพิ่มห้อง
        </button>
      </div>

      {notice && (
        <p className={`arm-notice arm-notice--${notice.tone}`} role={notice.tone === "error" ? "alert" : "status"}>
          {notice.text}
        </p>
      )}

      <div className="arm-panel">{body}</div>

      {!loading && !error && meta?.total_pages > 1 && (
        <Pagination page={page} totalPages={meta.total_pages} onChange={(p) => updateParams({ page: p > 1 ? p : "" })} />
      )}

      {formRoom !== undefined && (
        <RoomFormModal
          key={formRoom?.id || "new"}
          room={formRoom}
          branch={branch}
          branchName={user?.branch_name}
          roomTypes={roomTypes}
          onClose={() => setFormRoom(undefined)}
          onSaved={(text, tone) => {
            setFormRoom(undefined);
            setNotice({ text, tone });
            refetch();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDeleteRoomModal
          room={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => {
            setNotice({ text: `ลบห้อง ${deleteTarget.room_number} แล้ว`, tone: "success" });
            setDeleteTarget(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
