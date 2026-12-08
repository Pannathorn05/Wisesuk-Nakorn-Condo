import { useState, useEffect } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { login, discardLoginResult } from "../../api/authApi";
import { setTokens, isLoggedIn, isSessionExpired, clearSessionExpired } from "../../utils/authStorage";
import { validateLogin } from "../../utils/authValidation";
import { getHomePathForRole, MEMBER_LOGIN_ROLES } from "../../utils/roleRoutes";
import { AuthCard } from "../../components/auth/AuthCard";
import { AuthInput } from "../../components/auth/AuthInput";
import { IconMail, IconLockClosed } from "../../components/icons/index";
import "../../components/auth/AuthForm.css";

// หน้าเข้าสู่ระบบ (docs/task/frontend/05-login-register.md, FE-22) — ต่อ POST /auth/login จริง
export function LoginPage() {
  const navigate = useNavigate();
  // ข้อความที่หน้าอื่นส่งมา เช่นหลังเปลี่ยนรหัสผ่านสำเร็จ (docs/task/frontend/16-member-profile.md Gap 5)
  const notice = useLocation().state?.notice || "";
  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // ถูกพามาที่นี่เพราะ session หมดอายุ (client.jsx ต่ออายุไม่ได้) — บอกเหตุผลครั้งเดียว
  const [sessionExpired] = useState(isSessionExpired);
  useEffect(() => {
    clearSessionExpired();
  }, []);

  // login อยู่แล้วไม่ควรเห็นฟอร์มนี้ซ้ำ (ดู Gap ใน 05-login-register.md)
  if (isLoggedIn()) return <Navigate to="/" replace />;

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setFieldErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateLogin(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setFormError("");
    setSubmitting(true);
    try {
      const res = await login({ email: form.email.trim(), password: form.password });
      const result = res.data;

      // ประตูนี้สำหรับสมาชิกเท่านั้น (ผู้ใช้กำหนด 2026-10-15) — บัญชีผู้ดูแลต้องเข้าที่ /admin/login
      // backend ตอบ 200 ให้ทุกบทบาท จึงต้องปฏิเสธเองและไม่เก็บ token ไว้ (แบบเดียวกับที่หน้า /admin/login ปฏิเสธสมาชิก)
      if (!MEMBER_LOGIN_ROLES.includes(result?.user?.role)) {
        discardLoginResult(result);
        setFormError("บัญชีผู้ดูแลระบบไม่สามารถเข้าสู่ระบบที่หน้านี้ได้ กรุณาเข้าสู่ระบบที่หน้าสำหรับผู้ดูแลระบบ");
        return;
      }

      // จดจำฉัน: ติ๊ก = อยู่ข้ามการปิดเบราว์เซอร์ · ไม่ติ๊ก = หลุดเมื่อปิดแท็บ/เบราว์เซอร์ (ดู authStorage)
      setTokens(result, { remember: form.remember });
      navigate(getHomePathForRole(result.user.role), { replace: true });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่ระบบเพื่อจองห้องพักออนไลน์"
      error={formError || (sessionExpired && !notice ? "เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง" : "")}
      notice={notice}
      footer={
        <>
          ยังไม่มีบัญชี? <Link to="/register">สมัครสมาชิก</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <AuthInput
          label="อีเมล"
          type="email"
          icon={<IconMail width={18} height={18} />}
          placeholder="your@gmail.com"
          autoComplete="email"
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          error={fieldErrors.email}
        />

        <AuthInput
          label="รหัสผ่าน"
          type="password"
          icon={<IconLockClosed width={18} height={18} />}
          placeholder="••••••••"
          autoComplete="current-password"
          value={form.password}
          onChange={(e) => updateField("password", e.target.value)}
          error={fieldErrors.password}
        />

        <div className="auth-form__meta">
          <label className="auth-form__remember">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => updateField("remember", e.target.checked)}
            />
            จดจำฉัน
          </label>
          <Link to="/contact" className="auth-form__forgot">
            ลืมรหัสผ่าน?
          </Link>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        </button>
      </form>
    </AuthCard>
  );
}
