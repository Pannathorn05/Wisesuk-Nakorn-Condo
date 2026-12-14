import { apiClient } from "./client";

// POST /api/v1/auth/register -> AuthResult { access_token, refresh_token, user }
// body ต้องมีแค่ email/password/name_prefix/first_name/last_name/phone · name_prefix บังคับ (mr/mrs/miss/unspecified) (additionalProperties: false — ห้ามส่ง role)
export function register(body) {
  return apiClient.post("/auth/register", body);
}

// POST /api/v1/auth/login -> AuthResult เหมือนกัน
export function login(body) {
  return apiClient.post("/auth/login", body);
}

// POST /api/v1/auth/logout -> 204 เสมอ (docs/openapi.yaml: "ตอบ 204 เสมอ ไม่ว่า token จะใช้ได้หรือไม่")
export function logout(refreshToken) {
  return apiClient.post("/auth/logout", { refresh_token: refreshToken });
}

// ปฏิเสธผลการ login ที่มาผิดประตู: ไม่เก็บ token ไว้ในเบราว์เซอร์ และยกเลิก refresh token ที่เพิ่งออกให้ฝั่ง server ด้วย
// (ไม่งั้น refresh token ยังใช้ได้อีก 30 วัน — ช่องว่าง SPEC AC-37) · best-effort: เน็ตหลุดก็ไม่ค้างผู้ใช้
export function discardLoginResult(result) {
  if (result?.refresh_token) logout(result.refresh_token).catch(() => {});
}
