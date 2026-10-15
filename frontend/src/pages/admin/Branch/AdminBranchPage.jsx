import { useAdminBranch } from "../../../hooks/useAdminBranch";
import { getCurrentUser } from "../../../utils/authStorage";
import { Skeleton } from "../../../components/common/Skeleton";
import { ErrorState } from "../../../components/common/ErrorState";
import { EmptyState } from "../../../components/common/EmptyState";
import { BranchDetailView } from "./BranchDetailView";
import "../../superadmin/BranchEdit/BranchEdit.css";
import "./AdminBranchPage.css";

// หน้ารายละเอียดสาขาของ admin (prototype หน้า 49–52 ภาพ 65–68) — docs/task/frontend/14-admin-branch.md FE-71…FE-76
// โหลดข้อมูลสาขาของตัวเองแล้วใช้ BranchDetailView ร่วมกับหน้าของ superadmin
// ทุกเส้นเขียนไม่ส่ง branch_id (branchId = undefined) — backend ใช้สาขาของ admin คนนี้เอง (สาขาอื่น → 403)
export function AdminBranchPage() {
  const user = getCurrentUser();
  const { branch, amenities, loading, error, refetch } = useAdminBranch(user?.branch_id);

  if (!user?.branch_id) {
    return (
      <div className="bedit-page abr-page">
        <h1 className="bedit-page__title">รายละเอียดสาขา</h1>
        <EmptyState message="บัญชีนี้ยังไม่ได้ผูกกับสาขา กรุณาติดต่อหัวหน้าผู้ดูแลระบบ" />
      </div>
    );
  }

  if (loading && !branch) return <BranchPageSkeleton />;

  if (error && !branch) {
    // 404 = สาขาถูกปิดใช้งาน (GET /branches/{id} ของ Guest ไม่คืนสาขาที่ปิด) ลองใหม่กี่ครั้งก็เหมือนเดิม (Gap 2)
    return (
      <div className="bedit-page abr-page">
        <h1 className="bedit-page__title">รายละเอียดสาขา</h1>
        {error.status === 404 ? (
          <EmptyState message="ไม่พบข้อมูลสาขาของคุณ (สาขาอาจถูกปิดใช้งาน) กรุณาติดต่อหัวหน้าผู้ดูแลระบบ" />
        ) : (
          <ErrorState message={error.message || "โหลดข้อมูลสาขาไม่สำเร็จ"} onRetry={refetch} />
        )}
      </div>
    );
  }

  return <BranchDetailView loaded={branch} amenities={amenities} branchId={undefined} onStale={refetch} />;
}

export function BranchPageSkeleton() {
  return (
    <div className="bedit-page abr-page">
      <Skeleton width="60%" height="2.5rem" />
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} height="220px" radius="20px" style={{ marginTop: "1.5rem" }} />
      ))}
    </div>
  );
}
