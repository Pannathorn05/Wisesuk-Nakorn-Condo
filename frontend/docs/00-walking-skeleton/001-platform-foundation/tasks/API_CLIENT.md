# API client (FE-00)

ย้ายจาก `docs/Task-FE/01-homepage.md` เมื่อ 2026-10-16 (เนื้อหาเขียนย้อนจากโค้ดจริงเมื่อ 2026-10-04)
อ้างอิง spec: AC-30
กติกา: อ้างอิง API จริงจาก `docs/openapi.yaml` เท่านั้น — ไม่เดา ไม่สร้าง endpoint ใหม่ ไม่ mock แทนของจริง

## ไฟล์ (ตรวจ 2026-10-16)
- `frontend/src/api/client.jsx` — ตัวกลางเดียวที่เรียก `fetch`
- เส้นตามเรื่อง: `adminApi.jsx`, `amenityApi.jsx`, `authApi.jsx`, `bookingApi.jsx`, `branchApi.jsx`, `meApi.jsx`, `roomApi.jsx`, `superadminApi.jsx`
- `frontend/src/hooks/useAsync.jsx` — hook กลาง loading/error/refetch

---

**FE-00 · API client พื้นฐาน** ✅
- ทำจริง: `api/client.jsx` จุดเดียวรู้ base URL (`REACT_APP_API_BASE_URL`, ค่าตั้งต้น `http://localhost:8080/api/v1`) + `API_ORIGIN` สำหรับประกอบ URL ไฟล์ static ·
  แปลง error เป็น `ApiError` (`code`/`message`/`fields`/`status`, มีตารางข้อความไทยสำรองตาม `error.code`) และ `NetworkError` (เน็ตหลุด/backend ปิด) ·
  response ที่ไม่ใช่ JSON (เช่น 502 HTML) → `ApiError internal_error` ไม่ปล่อย SyntaxError · แนบ `Authorization` ถ้ามี token ·
  `api/branchApi.jsx` (`listBranches`, `getBranch`) · `hooks/useAsync.jsx` hook กลาง loading/error/refetch + abort เมื่อ unmount
- DoD (ผ่าน): ไม่มี `fetch` ตรงใน component · ยิง `GET /api/v1/branches` จริงได้ผล

## สิ่งที่รู้แล้วเกี่ยวกับ contract
- response จริงห่อด้วย `{ data: {...} }` — ทุกฟังก์ชันใน `api/` ต้อง unwrap `.data` (เจอตอน curl จริงในงาน FE-21 เมื่อ 2026-09-08)
- `api/client.jsx` รองรับ body เป็น `FormData` สำหรับอัปโหลดไฟล์ (เพิ่มในงาน FE-40 เมื่อ 2026-10-01)
- ยังไม่มีการต่ออายุ token อัตโนมัติ → เป็นงานของ AC-43 (01-user/002-authentication)
