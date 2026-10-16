# 02 Branch (หน้าเว็บ)

หน้าที่แสดงหรือแก้ข้อมูลสาขา · ฝั่งระบบหลังบ้านอยู่ที่ [backend/docs/02-branch](../../../backend/docs/02-branch/README.md)

## feature

| feature | หน้า | AC | task | สถานะ |
|---|---|---|---|---|
| [001-branch-public](001-branch-public/) | `/` หน้าแรก, `/branches`, `/branches/:id`, `/branches/:id/map`, `/contact` | 32, 33, 35 | FE-02–FE-13, FE-19–FE-20 | เสร็จ (มีงานค้างใน backlog) |
| [002-branch-management](002-branch-management/) | `/superadmin/branches`, `/superadmin/branches/:id`, `/admin/branch` | 40, 51 | FE-40–FE-46, FE-71–FE-76 | เสร็จ |

## ขอบเขตโค้ด
`src/front-office/home/`, `src/front-office/branches/`, `src/front-office/contact/`, `src/front-office/shared/assets/branchPhotos.jsx`, `src/front-office/shared/hooks/useBranches.jsx`, `src/api/branchApi.jsx`, `src/api/amenityApi.jsx`, `src/components/icons/amenityIconMap.jsx`, `src/pages/superadmin/Branches/`, `src/pages/superadmin/BranchEdit/`, `src/pages/admin/Branch/`, `src/utils/branchEdit.jsx`, `src/hooks/useAdminBranch.jsx`, `src/hooks/useAllBranches.jsx`, `src/hooks/useBranchDetail.jsx`
