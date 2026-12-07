import { Link } from "react-router-dom";
import { useAllBranches } from "../../../hooks/useAllBranches";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import "../Staff/StaffPage.css";
import "./BranchesPage.css";

// หน้าจัดการสาขา (prototype หน้า 43 ภาพ 56) — docs/task/frontend/09-superadmin-branches.md FE-40
// ไม่มีปุ่มเพิ่ม/ลบสาขา ตรงกับ backend ที่ไม่มี endpoint สร้าง/ลบสาขา
// คอลัมน์ "รายละเอียด" เป็นข้อความคงที่เหมือนกันทุกแถวตามภาพ (บอกว่าหน้าแก้ไขมีส่วนไหนบ้าง)
export function BranchesPage() {
  const { branches, loading, error, refetch } = useAllBranches();

  return (
    <div className="staff-page">
      <div className="staff-page__head">
        <h1>จัดการสาขา</h1>
      </div>

      {loading && (
        <div className="staff-page__skeleton">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height="56px" radius="12px" />
          ))}
        </div>
      )}

      {!loading && error && <ErrorState message="โหลดรายการสาขาไม่สำเร็จ" onRetry={refetch} />}

      {!loading && !error && branches.length === 0 && <EmptyState message="ยังไม่มีสาขาในระบบ" />}

      {!loading && !error && branches.length > 0 && (
        <div className="staff-table__wrap">
          <table className="staff-table branches-table">
            <thead>
              <tr>
                <th>สาขา</th>
                <th>รายละเอียด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.id}>
                  <td>
                    {b.name}
                    {/* ภาพไม่มี แต่ API คืนสาขาที่ปิดใช้งานมาด้วย — บอกไว้กันสับสน */}
                    {!b.is_active && <span className="branches-table__inactive">ปิดใช้งาน</span>}
                  </td>
                  <td>สาขา สิ่งอำนวยความสะดวก สถานที่ใกล้เคียง รูปภาพ</td>
                  <td>
                    <Link to={`/superadmin/branches/${b.id}`} className="staff-table__edit">
                      แก้ไข
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
