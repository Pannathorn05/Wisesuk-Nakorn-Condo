package config

import (
	"reflect"
	"testing"
)

// setRequired ตั้งค่าขั้นต่ำที่ Load บังคับ เพื่อให้เทสแต่ละตัวโฟกัสเฉพาะตัวแปรที่สนใจ
func setRequired(t *testing.T) {
	t.Helper()
	t.Setenv("DATABASE_URL", "postgres://localhost/test")
	t.Setenv("JWT_SECRET", "config-test-secret-at-least-32-characters")
}

// ---------------------------------------------------------------- SMTP + ลืมรหัสผ่าน (AC-23, T-20)

// setProductionMail ตั้งค่าอีเมลครบสำหรับ production เทสแต่ละตัวลบทีละค่าเพื่อดูว่าขาดแล้วไม่ผ่าน
func setProductionMail(t *testing.T) {
	t.Helper()
	setRequired(t)
	t.Setenv("APP_ENV", "production")
	t.Setenv("SMTP_HOST", "smtp.example.com")
	t.Setenv("SMTP_FROM", "no-reply@example.com")
	t.Setenv("PASSWORD_RESET_SECRET", "reset-secret-at-least-32-characters-long")
}

func TestProductionMailConfigComplete(t *testing.T) {
	setProductionMail(t)

	cfg, err := Load()
	if err != nil {
		t.Fatalf("ตั้งค่าครบต้องผ่าน: %v", err)
	}
	if cfg.SMTPPort != 587 || cfg.SMTPTLS != "starttls" {
		t.Errorf("ค่าตั้งต้น port/tls = %d/%q ต้องการ 587/starttls", cfg.SMTPPort, cfg.SMTPTLS)
	}
}

// production ที่ส่งอีเมลไม่ได้ = member ขอรหัสแล้วไม่มีวันได้ ต้องรู้ตั้งแต่ตอน start ไม่ใช่ตอนมีคนบ่น
func TestProductionRequiresMailConfig(t *testing.T) {
	for _, tc := range []struct{ name, key, value string }{
		{"ไม่มี SMTP_HOST", "SMTP_HOST", ""},
		{"ไม่มี SMTP_FROM", "SMTP_FROM", ""},
		{"ไม่มี PASSWORD_RESET_SECRET", "PASSWORD_RESET_SECRET", ""},
		{"PASSWORD_RESET_SECRET สั้นเกิน", "PASSWORD_RESET_SECRET", "too-short"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			setProductionMail(t)
			t.Setenv(tc.key, tc.value)
			if _, err := Load(); err == nil {
				t.Fatalf("production %s ต้องได้ error", tc.name)
			}
		})
	}
}

func TestSMTPTLSRejectsUnknownMode(t *testing.T) {
	setRequired(t)
	t.Setenv("SMTP_TLS", "ssl")
	if _, err := Load(); err == nil {
		t.Fatal("SMTP_TLS ที่ไม่ใช่ starttls/tls/none ต้องได้ error")
	}
}

// dev รันได้โดยไม่ตั้งค่าอีเมลเลย — ระบบใช้ตัวส่งที่พิมพ์ลง log แทน และยืม JWT_SECRET มาเป็น secret ของรหัส
func TestDevelopmentRunsWithoutMailConfig(t *testing.T) {
	setRequired(t)
	t.Setenv("APP_ENV", "development")
	t.Setenv("SMTP_HOST", "")
	t.Setenv("PASSWORD_RESET_SECRET", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("dev ไม่ตั้งค่าอีเมลต้องผ่าน: %v", err)
	}
	if cfg.PasswordResetSecret != cfg.JWTSecret {
		t.Error("dev ไม่ตั้ง PASSWORD_RESET_SECRET ต้องยืมค่า JWT_SECRET")
	}
}

func TestTrustedProxiesDefaultsToNone(t *testing.T) {
	setRequired(t)
	t.Setenv("TRUSTED_PROXIES", "")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	if len(cfg.TrustedProxies) != 0 {
		t.Errorf("TrustedProxies = %v ต้องว่าง", cfg.TrustedProxies)
	}
}

func TestTrustedProxiesAcceptsIPAndCIDR(t *testing.T) {
	setRequired(t)
	t.Setenv("TRUSTED_PROXIES", " 10.0.0.1 , 172.16.0.0/12,::1")

	cfg, err := Load()
	if err != nil {
		t.Fatalf("Load: %v", err)
	}
	want := []string{"10.0.0.1", "172.16.0.0/12", "::1"}
	if !reflect.DeepEqual(cfg.TrustedProxies, want) {
		t.Errorf("TrustedProxies = %v ต้องการ %v", cfg.TrustedProxies, want)
	}
}

// ค่าที่พิมพ์ผิดต้องทำให้ server ไม่ start — ถ้าปล่อยผ่านเงียบ ๆ ระบบจะไม่เชื่อ proxy ตัวจริง
// แล้ว IP ใน log กลายเป็น IP ของ proxy ทั้งหมดโดยไม่มีใครรู้
func TestTrustedProxiesRejectsInvalidValue(t *testing.T) {
	setRequired(t)
	t.Setenv("TRUSTED_PROXIES", "10.0.0.1,nginx")

	if _, err := Load(); err == nil {
		t.Fatal("ต้องได้ error เมื่อ TRUSTED_PROXIES มีค่าที่ไม่ใช่ IP หรือ CIDR")
	}
}
