import { Link, useParams } from "react-router-dom";
import { useBranchForEdit } from "../../../hooks/useAllBranches";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { BranchDetailView } from "../../admin/Branch/BranchDetailView";
import { BranchPageSkeleton } from "../../admin/Branch/AdminBranchPage";
import "./BranchEdit.css";
import "../../admin/Branch/AdminBranchPage.css";

// หน้าแก้ไขรายละเอียดสาขาของ superadmin (prototype หน้า 44 ภาพ 57) — docs/task/frontend/09-superadmin-branches.md
// เปลี่ยนเป็นแบบเดียวกับหน้า admin (ผู้ใช้ขอ 2026-10-15): การ์ดอ่าน + modal แยกต่อการ์ด บันทึกทีละการ์ด เต็มความกว้าง
// (เดิมเป็นแก้ในการ์ด + ปุ่มบันทึก/ยกเลิกรวมท้ายหน้า) · ต่างจาก admin ตรงที่ทุกเส้นเขียน "ต้องส่ง" branch_id ของสาขาที่เลือก
// ข้อมูลมาจาก GET /superadmin/branches (รวมสาขาที่ปิด) — ไม่ใช้เส้นของ Guest เพราะสาขาที่ปิดจะได้ 404
export function BranchEditPage() {
  const { branchId } = useParams();
  const { branch, amenities, loading, error, refetch } = useBranchForEdit(branchId);

  if (loading && !branch) return <BranchPageSkeleton />;

  if (error && !branch) {
    return (
      <div className="bedit-page abr-page">
        <ErrorState message={error.message || "โหลดข้อมูลสาขาไม่สำเร็จ"} onRetry={refetch} />
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="bedit-page abr-page">
        <EmptyState message="ไม่พบสาขาที่ต้องการ">
          <Link to="/superadmin/branches" className="btn btn-outline">
            กลับไปหน้าจัดการสาขา
          </Link>
        </EmptyState>
      </div>
    );
  }

  return <BranchDetailView loaded={branch} amenities={amenities} branchId={branch.id} onStale={refetch} />;
}
