import { apiClient } from "./client";
import { setTokens, getAccessToken, isLoggedIn, isSessionExpired, clearSessionExpired } from "../utils/authStorage";

function reply(status, body) {
  return Promise.resolve({
    status,
    ok: status >= 200 && status < 300,
    text: () => Promise.resolve(body === undefined ? "" : JSON.stringify(body)),
  });
}

const UNAUTHORIZED = { error: { code: "unauthorized", message: "unauthorized" } };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  clearSessionExpired();
  global.fetch = jest.fn();
  setTokens({ access_token: "old", refresh_token: "r-old", user: { id: "usr-1", role: "admin" } }, { remember: true });
});

it("เจอ 401 → ต่ออายุแล้วยิงคำขอเดิมซ้ำด้วย token ใหม่", async () => {
  fetch
    .mockImplementationOnce(() => reply(401, UNAUTHORIZED))
    .mockImplementationOnce(() => reply(200, { data: { access_token: "new", refresh_token: "r-new" } }))
    .mockImplementationOnce(() => reply(200, { data: "ok" }));

  await expect(apiClient.get("/admin/rooms")).resolves.toEqual({ data: "ok" });
  expect(fetch.mock.calls[1][0]).toContain("/auth/refresh");
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ refresh_token: "r-old" });
  expect(fetch.mock.calls[2][1].headers.Authorization).toBe("Bearer new");
  expect(getAccessToken()).toBe("new");
});

it("401 พร้อมกันหลายคำขอ → แลก refresh token แค่ครั้งเดียว", async () => {
  fetch.mockImplementation((url) => {
    if (url.includes("/auth/refresh")) return reply(200, { data: { access_token: "new", refresh_token: "r-new" } });
    return reply(fetch.mock.calls.filter(([u]) => u.includes("/auth/refresh")).length ? 200 : 401, { data: "ok" });
  });
  await Promise.all([apiClient.get("/a"), apiClient.get("/b")]);
  expect(fetch.mock.calls.filter(([u]) => u.includes("/auth/refresh"))).toHaveLength(1);
});

it("ต่ออายุไม่ได้ → ออกจากระบบและตั้งธง session หมดอายุ", async () => {
  fetch
    .mockImplementationOnce(() => reply(401, UNAUTHORIZED))
    .mockImplementationOnce(() => reply(401, UNAUTHORIZED));
  await expect(apiClient.get("/admin/rooms")).rejects.toMatchObject({ status: 401 });
  expect(isLoggedIn()).toBe(false);
  expect(isSessionExpired()).toBe(true);
});

it("401 ของ /auth/login (รหัสผิด) ไม่พยายามต่ออายุ", async () => {
  fetch.mockImplementationOnce(() => reply(401, { error: { code: "invalid_credentials" } }));
  await expect(apiClient.post("/auth/login", {})).rejects.toMatchObject({ status: 401 });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(isLoggedIn()).toBe(true);
});

it("getBlob ส่ง Authorization แล้วคืน Blob · ไม่สำเร็จได้ ApiError ตามปกติ", async () => {
  const blob = { type: "image/jpeg" };
  fetch.mockImplementationOnce(() => Promise.resolve({ status: 200, ok: true, blob: () => Promise.resolve(blob) }));
  await expect(apiClient.getBlob("/bookings/b1/payments/p1/slip")).resolves.toBe(blob);
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer old");

  fetch.mockImplementationOnce(() => reply(404, { error: { code: "not_found", message: "ไม่พบ" } }));
  await expect(apiClient.getBlob("/bookings/b1/payments/p2/slip")).rejects.toMatchObject({ status: 404 });
});
