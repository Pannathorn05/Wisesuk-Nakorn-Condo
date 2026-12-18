import { useState } from "react";
import { useStaffList } from "../../../hooks/useStaffList";
import { getCurrentUser } from "../../../utils/authStorage";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { IconClose, IconTrash } from "../../../components/icons/index";
import { StaffFormModal } from "./StaffFormModal";
import { ConfirmDeleteModal } from "./ConfirmDeleteModal";
import { ResetPasswordModal } from "./ResetPasswordModal";
import "./StaffPage.css";

// หน้าจัดการผู้ดูแลระบบ (prototype หน้า 40 ภาพ 53) — docs/task/frontend/08-superadmin-staff.md
export function StaffPage() {
  const { staff, branches, getAvailableBranches, loading, error, refetch } = useStaffList();
  const [formTarget, setFormTarget] = useState(null); // { staff } = แก้ไข, {} = เพิ่มใหม่, null = ปิด
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [notice, setNotice] = useState("");
  const currentUser = getCurrentUser();

  const branchName = (branchId) => branches.find((b) => b.id === branchId)?.name || "—";
  // admin ที่ถูกปลดออกจากสาขา (AC-53) ไม่มี branch_id — แยกข้อความให้รู้ว่าต้องกำหนดสาขาใหม่
  const branchCell = (u) => {
    if (u.role === "superadmin") return "ทุกสาขา";
    if (!u.branch_id) return <span className="staff-table__unassigned">ยังไม่ได้กำหนดสาขา</span>;
    return branchName(u.branch_id);
  };

  function handleSaved() {
    setFormTarget(null);
    refetch();
  }

  // ไม่แสดงรหัสอีกหลังปิดหน้าต่าง — superadmin ต้องแจ้งเองทางช่องทางที่ปลอดภัย
  function handleReset(target) {
    setResetTarget(null);
    setNotice(
      `ตั้งรหัสใหม่ให้ ${target.first_name} ${target.last_name} แล้ว กรุณาแจ้งรหัสให้ผู้ดูแลทางช่องทางที่ปลอดภัย`
    );
    refetch();
  }

  function handleDeleted() {
    setDeleteTarget(null);
    refetch();
  }

  return (
    <div className="staff-page">
      <div className="staff-page__head">
        <div>
          <h1>จัดการผู้ดูแลระบบ</h1>
          <p>เพิ่ม/แก้ไข บัญชี Admin สาขา และกำหนดสิทธิ์ดูแลสาขา</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setFormTarget({})}>
          เพิ่มผู้ดูแล
        </button>
      </div>

      {notice && (
        <div className="staff-page__notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="ปิดข้อความ">
            <IconClose width={16} height={16} />
          </button>
        </div>
      )}

      {loading && (
        <div className="staff-page__skeleton">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height="56px" radius="12px" />
          ))}
        </div>
      )}

      {!loading && error && <ErrorState message="โหลดรายชื่อผู้ดูแลไม่สำเร็จ" onRetry={refetch} />}

      {!loading && !error && staff.length === 0 && <EmptyState message="ยังไม่มีบัญชีผู้ดูแลในระบบ" />}

      {!loading && !error && staff.length > 0 && (
        <div className="staff-table__wrap">
          <table className="staff-table">
            <thead>
              <tr>
                <th>ผู้ดูแล</th>
                <th>บทบาท</th>
                <th>สิทธิ์ดูแลสาขา</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((u) => {
                const isSuperadmin = u.role === "superadmin";
                // ลบบัญชีตัวเองไม่ได้ (backend ตอบ 400) และ prototype ก็ไม่มีไอคอนลบในแถว superadmin
                const isSelf = u.id === currentUser?.id;
                const canDelete = !isSuperadmin && !isSelf;
                return (
                  <tr key={u.id}>
                    <td>
                      <strong>
                        {u.first_name} {u.last_name}
                      </strong>
                      <small>{u.email}</small>
                    </td>
                    <td>
                      {isSuperadmin ? <span className="staff-badge">Superadmin</span> : "Admin"}
                    </td>
                    <td>{branchCell(u)}</td>
                    <td>
                      <div className="staff-table__actions">
                        <button type="button" className="staff-table__edit" onClick={() => setFormTarget({ staff: u })}>
                          แก้ไข
                        </button>
                        {/* FE-111: รหัสของตัวเองเปลี่ยนที่หน้าข้อมูลส่วนตัว (ต้องใส่รหัสเดิม) */}
                        {!isSelf && (
                          <button
                            type="button"
                            className="staff-table__edit"
                            onClick={() => setResetTarget(u)}
                            aria-label={`รีเซ็ตรหัสผ่าน ${u.first_name} ${u.last_name}`}
                          >
                            รีเซ็ตรหัสผ่าน
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="staff-table__delete"
                            onClick={() => setDeleteTarget(u)}
                            aria-label={`ลบ ${u.first_name} ${u.last_name}`}
                          >
                            <IconTrash width={18} height={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <StaffFormModal
        open={Boolean(formTarget)}
        key={formTarget?.staff?.id || (formTarget ? "new" : "closed")}
        staff={formTarget?.staff}
        branchOptions={getAvailableBranches(formTarget?.staff?.id)}
        onClose={() => setFormTarget(null)}
        onSaved={handleSaved}
      />

      <ResetPasswordModal
        open={Boolean(resetTarget)}
        key={resetTarget?.id || "reset-closed"}
        staff={resetTarget}
        onClose={() => setResetTarget(null)}
        onDone={handleReset}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        staff={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
