// ที่เก็บ token ฝั่ง client จุดเดียว — ทุกที่ที่ต้องอ่าน/เขียน token ต้องผ่านไฟล์นี้เท่านั้น
// field name (access_token / refresh_token) ตรงกับ docs/openapi.yaml AuthResponse

const ACCESS_TOKEN_KEY = "wisetsuk_access_token";
const REFRESH_TOKEN_KEY = "wisetsuk_refresh_token";
// เก็บ user ที่ login อยู่ (มากับ AuthResult ของ POST /auth/login|/auth/register) ไว้ด้วย เพราะ
// role ต้องใช้ตัดสินใจ redirect/กัน route ของโซนผู้ดูแล และต้องรอดจากการ reload หน้า
// (docs/openapi.yaml UserRole เขียนกำกับเองว่า frontend ใช้ค่านี้เลือกปลายทางหลังล็อกอิน)
const USER_KEY = "wisetsuk_user";

// event ภายในแท็บเดียวกัน — component อื่น (เช่น Header, FE-24) ที่ต้องรู้ทันทีว่า login/logout
// เปลี่ยนสถานะ ต้อง subscribe ผ่าน onAuthChange แทนที่จะ poll localStorage เอง (window "storage"
// event ของเบราว์เซอร์ยิงเฉพาะข้ามแท็บ ไม่ยิงในแท็บที่เป็นคนเปลี่ยนค่าเอง จึงต้องมี event ของเราเองด้วย)
const AUTH_EVENT = "wisetsuk_auth_changed";

// "จดจำฉัน" (FE-22/FE-27):
//   ติ๊ก    → localStorage  อยู่ข้ามการปิดเบราว์เซอร์ (นานสุดตามอายุ refresh token 30 วัน) และแชร์ทุกแท็บ
//   ไม่ติ๊ก → sessionStorage ปิดแท็บ/เบราว์เซอร์แล้วหลุด (เครื่องสาธารณะ) — เปิดแท็บใหม่ต้อง login ใหม่
// ชุด token อยู่ที่เดียวเสมอ: setTokens ล้างอีกที่ทิ้งทุกครั้ง อ่านจาก sessionStorage ก่อน (ถ้ามี)
const KEYS = [ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY];

// เข้าถึง storage ไม่ได้ (Safari private mode บางรุ่น/ปิด cookie) ต้องไม่ทำให้ทั้งแอปพัง
function safeGet(store, key) {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(store, key, value) {
  try {
    store.setItem(key, value);
  } catch {
    // ignore
  }
}

function safeRemove(store, key) {
  try {
    store.removeItem(key);
  } catch {
    // ignore
  }
}

// storage ที่ถือชุด token อยู่ตอนนี้ (null = ยังไม่ได้ login)
function activeStore() {
  if (safeGet(sessionStorage, ACCESS_TOKEN_KEY)) return sessionStorage;
  if (safeGet(localStorage, ACCESS_TOKEN_KEY)) return localStorage;
  return null;
}

function read(key) {
  const store = activeStore();
  return store ? safeGet(store, key) : null;
}

export function getAccessToken() {
  return read(ACCESS_TOKEN_KEY);
}

export function getRefreshToken() {
  return read(REFRESH_TOKEN_KEY);
}

// รับ AuthResult/TokenPair ทั้งก้อนได้เลย (มี user มาด้วยก็เก็บให้ ไม่มีก็คง user เดิม)
// remember: true/false = เลือกที่เก็บใหม่ (ตอน login) · ไม่ส่ง = คงที่เดิม (ตอน refresh)
//   ยังไม่เคย login และไม่ส่ง (เช่นหลังสมัครสมาชิก) → localStorage เหมือนพฤติกรรมเดิม
export function setTokens({ access_token, refresh_token, user }, { remember } = {}) {
  let store;
  if (remember === undefined) store = activeStore() || localStorage;
  else store = remember ? localStorage : sessionStorage;

  const other = store === localStorage ? sessionStorage : localStorage;
  const keepUser = user ? null : safeGet(store, USER_KEY) || safeGet(other, USER_KEY);
  KEYS.forEach((k) => safeRemove(other, k));

  if (access_token) safeSet(store, ACCESS_TOKEN_KEY, access_token);
  if (refresh_token) safeSet(store, REFRESH_TOKEN_KEY, refresh_token);
  if (user) safeSet(store, USER_KEY, JSON.stringify(user));
  else if (keepUser) safeSet(store, USER_KEY, keepUser);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function clearTokens() {
  KEYS.forEach((k) => {
    safeRemove(localStorage, k);
    safeRemove(sessionStorage, k);
  });
  window.dispatchEvent(new Event(AUTH_EVENT));
}

// session หมดอายุ (ต่ออายุไม่ได้) — client.jsx ตั้งธงไว้ ให้หน้า login บอกผู้ใช้ว่าทำไมถึงหลุด
const EXPIRED_KEY = "wisetsuk_session_expired";

export function markSessionExpired() {
  safeSet(sessionStorage, EXPIRED_KEY, "1");
}

export function isSessionExpired() {
  return safeGet(sessionStorage, EXPIRED_KEY) === "1";
}

// หน้า login ลบธงหลังแสดงข้อความแล้ว (แยกจากการอ่าน เพราะ StrictMode เรียก state initializer 2 รอบ)
export function clearSessionExpired() {
  safeRemove(sessionStorage, EXPIRED_KEY);
}

export function getCurrentUser() {
  const raw = read(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    // ข้อมูลเสีย (เช่นถูกแก้มือใน devtools) — ถือว่าไม่มี user ดีกว่าให้ทั้งแอปพัง
    return null;
  }
}

export function getCurrentRole() {
  return getCurrentUser()?.role || null;
}

export function isLoggedIn() {
  return Boolean(getAccessToken());
}

// คืนฟังก์ชันยกเลิก subscribe (ใช้ใน useEffect cleanup) — ฟัง "storage" ด้วยเพื่อ sync ข้ามแท็บ
export function onAuthChange(callback) {
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}
