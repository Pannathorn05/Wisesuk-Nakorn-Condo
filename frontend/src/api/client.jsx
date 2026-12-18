import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
  markSessionExpired,
} from "../utils/authStorage";

// จุดเดียวที่รู้จัก base URL ของ backend — ห้ามมีการ fetch/axios ตรงในหน้า component
// (docs/c.md ข้อ 8, .claude/CLAUDE.md ส่วน Architecture)
const BASE_URL = (process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api/v1").replace(/\/+$/, "");

// backend เสิร์ฟไฟล์ static (GET /uploads/*filepath, GET /files/:assetID) ที่ root ของ server
// ไม่ได้อยู่ใต้ /api/v1 — ตัด /api/v1 ออกจาก BASE_URL เอาไว้ให้ที่อื่นประกอบ URL รูป static ได้
// โดยไม่ต้องรู้จัก host ของ backend เอง (ดู src/assets/branchPhotos.jsx)
export const API_ORIGIN = BASE_URL.replace(/\/api\/v1\/?$/, "");

// ตารางแปล error.code (docs/openapi.yaml ErrorCode) เป็นข้อความไทยสำรอง
// ปกติ backend ส่ง error.message เป็นภาษาไทยมาให้อยู่แล้ว ตารางนี้ใช้เฉพาะตอน message ไม่มา
const ERROR_CODE_FALLBACK = {
  unauthorized: "กรุณาเข้าสู่ระบบก่อนใช้งานส่วนนี้",
  forbidden: "ไม่มีสิทธิ์เข้าถึงข้อมูลนี้",
  not_found: "ไม่พบข้อมูลที่ต้องการ",
  conflict: "ข้อมูลถูกใช้งานไปแล้ว",
  bad_request: "คำขอไม่ถูกต้อง",
  validation_failed: "ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
  method_not_allowed: "ไม่รองรับคำขอนี้",
  internal_error: "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ กรุณาลองใหม่",
  invalid_credentials: "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  account_disabled: "บัญชีนี้ถูกระงับการใช้งาน",
  room_unavailable: "ห้องนี้ไม่ว่างแล้ว",
  invalid_state: "สถานะปัจจุบันทำรายการนี้ไม่ได้",
};

export class ApiError extends Error {
  constructor({ code, message, fields, status }) {
    super(message || ERROR_CODE_FALLBACK[code] || "เกิดข้อผิดพลาด กรุณาลองใหม่");
    this.name = "ApiError";
    this.code = code;
    this.fields = fields || null;
    this.status = status;
  }
}

// error ที่ยิงไม่ถึง backend เลย (เน็ตหลุด, backend ปิดอยู่, CORS ฯลฯ)
export class NetworkError extends Error {
  constructor(cause) {
    super("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่");
    this.name = "NetworkError";
    this.cause = cause;
  }
}

function buildUrl(path, params) {
  const url = new URL(BASE_URL + path);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, value);
    });
  }
  return url.toString();
}

// ---- ต่ออายุ token อัตโนมัติ
// access token อายุ 30 นาที — เจอ 401 ให้แลก refresh token เป็นคู่ใหม่ (POST /auth/refresh) แล้วยิงคำขอเดิมซ้ำครั้งเดียว
// refresh token ใช้ได้ครั้งเดียว (backend หมุนใบใหม่ทุกครั้ง) จึงต้องมีการแลกแค่ทีละครั้ง:
// คำขอที่เจอ 401 พร้อมกันหลายตัวรอ promise เดียวกัน
let refreshing = null;

// /auth/* ไม่ต่ออายุ — 401 ของ login คือรหัสผิด, ของ refresh เองคือหมดอายุจริง (กันวนไม่รู้จบ)
const NO_REFRESH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

async function refreshTokens() {
  const used = getRefreshToken();
  if (!used) return false;
  try {
    const res = await send("/auth/refresh", { method: "POST", body: { refresh_token: used } }, null);
    setTokens(res.data); // คงที่เก็บเดิม (จดจำฉัน / ไม่จดจำ) และคง user เดิมถ้าไม่มีมา
    return true;
  } catch (err) {
    // แท็บอื่นแลกใบเดียวกันไปก่อนแล้ว (ใบเดิมจึงใช้ไม่ได้) — ถ้าใน storage มีใบใหม่แล้วถือว่าสำเร็จ
    if (getRefreshToken() && getRefreshToken() !== used) return true;
    if (err instanceof ApiError) {
      // หมดอายุ / ถูก logout / บัญชีถูกระงับหรือถูกปลดจากสาขา → ออกจากระบบ
      // RequireRole กับ Header ฟัง onAuthChange อยู่ จะพาไปหน้า login / กลับเป็นผู้เยี่ยมชมเอง
      markSessionExpired();
      clearTokens();
    }
    return false; // NetworkError: เน็ตหลุด — ไม่เตะออก ให้คำขอเดิม error ไปตามปกติ
  }
}

function refreshOnce() {
  if (!refreshing) refreshing = refreshTokens().finally(() => (refreshing = null));
  return refreshing;
}

async function request(path, opts = {}) {
  const token = getAccessToken();
  try {
    return await send(path, opts, token);
  } catch (err) {
    const canRefresh = err instanceof ApiError && err.status === 401 && token && !NO_REFRESH_PATHS.includes(path);
    if (!canRefresh) throw err;
    // ระหว่างที่คำขอนี้วิ่ง อาจมีคำขออื่นต่ออายุไปแล้ว — ใช้ token ใหม่ได้เลยไม่ต้องแลกซ้ำ
    const ok = getAccessToken() !== token || (await refreshOnce());
    if (!ok || !getAccessToken()) throw err;
    return send(path, opts, getAccessToken());
  }
}

async function send(path, { method = "GET", params, body, signal, responseType } = {}, token) {
  const headers = { Accept: "application/json" };
  // FormData (อัปโหลดรูป multipart) ต้องปล่อยให้ browser ตั้ง Content-Type เองพร้อม boundary
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) headers["Content-Type"] = "application/json";

  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal,
    });
  } catch (cause) {
    if (cause?.name === "AbortError") throw cause;
    throw new NetworkError(cause);
  }

  if (res.status === 204) return null;

  // ไฟล์ที่ต้องล็อกอินก่อนเปิด (เช่นสลิป) — สำเร็จได้ Blob · ไม่สำเร็จ backend ยังตอบ error เป็น JSON ตามปกติ
  if (responseType === "blob" && res.ok) return res.blob();

  // proxy/เกตเวย์ (เช่น 502 จาก nginx) หรือ URL ผิดที่ได้ index.html กลับมา ตอบเป็น HTML ไม่ใช่ JSON
  // แปลงเป็น ApiError ที่มีข้อความไทย แทนการปล่อย SyntaxError ภาษาอังกฤษไปถึงผู้ใช้
  const text = await res.text();
  let json = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      throw new ApiError({ code: "internal_error", status: res.status });
    }
  }

  if (!res.ok) {
    const err = json?.error || {};
    throw new ApiError({ code: err.code, message: err.message, fields: err.fields, status: res.status });
  }

  return json;
}

export const apiClient = {
  get: (path, opts) => request(path, { ...opts, method: "GET" }),
  // GET ไฟล์พร้อม header Authorization (ต่ออายุ token อัตโนมัติเหมือน get) -> Blob
  getBlob: (path, opts) => request(path, { ...opts, method: "GET", responseType: "blob" }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  patch: (path, body, opts) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" }),
};
