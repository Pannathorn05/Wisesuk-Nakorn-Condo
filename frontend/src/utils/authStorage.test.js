import { setTokens, clearTokens, getAccessToken, getRefreshToken, getCurrentUser, isLoggedIn } from "./authStorage";

const AUTH = { access_token: "a1", refresh_token: "r1", user: { id: "usr-1", role: "member" } };

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe("จดจำฉัน", () => {
  it("ติ๊ก = เก็บใน localStorage", () => {
    setTokens(AUTH, { remember: true });
    expect(localStorage.getItem("wisetsuk_access_token")).toBe("a1");
    expect(sessionStorage.getItem("wisetsuk_access_token")).toBeNull();
    expect(getCurrentUser()).toEqual(AUTH.user);
  });

  it("ไม่ติ๊ก = เก็บใน sessionStorage และล้างของเก่าใน localStorage", () => {
    setTokens(AUTH, { remember: true });
    setTokens({ ...AUTH, access_token: "a2" }, { remember: false });
    expect(sessionStorage.getItem("wisetsuk_access_token")).toBe("a2");
    expect(localStorage.getItem("wisetsuk_access_token")).toBeNull();
    expect(getAccessToken()).toBe("a2");
    expect(isLoggedIn()).toBe(true);
  });

  it("ต่ออายุ (ไม่ส่ง remember) คงที่เก็บเดิมและคง user เดิม", () => {
    setTokens(AUTH, { remember: false });
    setTokens({ access_token: "a3", refresh_token: "r3" });
    expect(sessionStorage.getItem("wisetsuk_access_token")).toBe("a3");
    expect(getRefreshToken()).toBe("r3");
    expect(getCurrentUser()).toEqual(AUTH.user);
    expect(localStorage.getItem("wisetsuk_access_token")).toBeNull();
  });

  it("ยังไม่ login และไม่ส่ง remember (สมัครสมาชิก) = localStorage เหมือนเดิม", () => {
    setTokens(AUTH);
    expect(localStorage.getItem("wisetsuk_access_token")).toBe("a1");
  });

  it("clearTokens ล้างทั้งสองที่", () => {
    setTokens(AUTH, { remember: false });
    clearTokens();
    expect(isLoggedIn()).toBe(false);
    expect(getCurrentUser()).toBeNull();
  });
});
