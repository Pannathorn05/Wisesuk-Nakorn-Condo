package config

import (
	"fmt"
	"net"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

type Config struct {
	Env  string
	Port string

	DatabaseURL     string
	DBMaxConns      int32
	DBMinConns      int32
	DBConnectTimout time.Duration

	JWTSecret       string
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration

	UploadDir      string
	PublicBaseURL  string
	MaxUploadBytes int64
	AllowedOrigins []string
	// TrustedProxies คือ IP/CIDR ของ reverse proxy ที่อยู่หน้า API (nginx, load balancer)
	// เชื่อ X-Forwarded-For เฉพาะคำขอที่วิ่งมาจากในรายการนี้ ว่าง = ไม่มี proxy ใช้ IP ของ connection
	TrustedProxies  []string
	BcryptCost      int
	SeedAdminSecret string

	// StaffDefaultPassword คือรหัสผ่านตั้งต้นของบัญชีผู้ดูแลที่หัวหน้าผู้ดูแลสร้างจากหน้าเว็บ
	// (ฟอร์มไม่มีช่องรหัสผ่าน) บัญชีที่ได้รหัสนี้จะถูกบังคับให้ตั้งรหัสใหม่ก่อนใช้งานจริง
	// ไม่ตั้งค่าไว้ จะยืมค่าเดียวกับตอน seed เพื่อไม่ให้ต้องจำสองค่าตอน dev
	StaffDefaultPassword string

	// เข้าสู่ระบบด้วยบัญชีภายนอก — เว้นว่างไว้ได้ provider ที่ไม่มี client id/secret
	// จะถูกปิดไปเองโดยไม่ทำให้ระบบทั้งระบบรันไม่ขึ้น
	GoogleClientID       string
	GoogleClientSecret   string
	FacebookClientID     string
	FacebookClientSecret string

	// FrontendOAuthCallbackURL คือหน้าเว็บฝั่ง frontend ที่ผู้ใช้จะถูกส่งกลับไปหลัง
	// ยืนยันตัวตนเสร็จ พร้อม code หรือ error ใน query string
	FrontendOAuthCallbackURL string

	// ส่งอีเมล (ใช้ส่งรหัสลืมรหัสผ่าน AC-23) — dev เว้น SMTPHost ว่างได้ ระบบพิมพ์อีเมลลง log แทน
	// production ต้องตั้ง SMTPHost และ SMTPFrom ไม่งั้น Load ไม่ผ่าน
	SMTPHost     string
	SMTPPort     int
	SMTPUsername string
	SMTPPassword string
	SMTPFrom     string
	SMTPTLS      string // starttls (ค่าตั้งต้น) · tls · none

	// PasswordResetSecret คือกุญแจ HMAC ของรหัส OTP ที่เก็บในฐานข้อมูล แยกจาก JWT_SECRET
	// เพื่อให้เปลี่ยนกุญแจหนึ่งได้โดยไม่กระทบอีกอัน · dev ไม่ตั้ง = ยืม JWT_SECRET · production ต้องตั้งเอง
	PasswordResetSecret string
}

// Load อ่านค่าจาก .env (ถ้ามี) แล้วทับด้วย environment variable จริง
func Load() (*Config, error) {
	_ = godotenv.Load()

	cfg := &Config{
		Env:             getEnv("APP_ENV", "development"),
		Port:            getEnv("PORT", "8080"),
		DatabaseURL:     getEnv("DATABASE_URL", ""),
		DBMaxConns:      int32(getEnvInt("DB_MAX_CONNS", 10)),
		DBMinConns:      int32(getEnvInt("DB_MIN_CONNS", 2)),
		DBConnectTimout: time.Duration(getEnvInt("DB_CONNECT_TIMEOUT_SEC", 10)) * time.Second,
		JWTSecret:       getEnv("JWT_SECRET", ""),
		AccessTokenTTL:  time.Duration(getEnvInt("ACCESS_TOKEN_TTL_MIN", 30)) * time.Minute,
		RefreshTokenTTL: time.Duration(getEnvInt("REFRESH_TOKEN_TTL_DAY", 30)) * 24 * time.Hour,
		UploadDir:       getEnv("UPLOAD_DIR", "./uploads"),
		PublicBaseURL:   strings.TrimRight(getEnv("PUBLIC_BASE_URL", "http://localhost:8080"), "/"),
		MaxUploadBytes:  int64(getEnvInt("MAX_UPLOAD_MB", 5)) * 1024 * 1024,
		AllowedOrigins:  splitAndTrim(getEnv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173")),
		TrustedProxies:  splitAndTrim(getEnv("TRUSTED_PROXIES", "")),
		BcryptCost:      getEnvInt("BCRYPT_COST", 12),
		SeedAdminSecret: getEnv("SEED_DEFAULT_PASSWORD", "Wisetsuk!2026"),
		StaffDefaultPassword: getEnv("STAFF_DEFAULT_PASSWORD",
			getEnv("SEED_DEFAULT_PASSWORD", "Wisetsuk!2026")),

		GoogleClientID:       getEnv("GOOGLE_CLIENT_ID", ""),
		GoogleClientSecret:   getEnv("GOOGLE_CLIENT_SECRET", ""),
		FacebookClientID:     getEnv("FACEBOOK_CLIENT_ID", ""),
		FacebookClientSecret: getEnv("FACEBOOK_CLIENT_SECRET", ""),
		FrontendOAuthCallbackURL: getEnv("FRONTEND_OAUTH_CALLBACK_URL",
			"http://localhost:3000/auth/callback"),

		SMTPHost:            getEnv("SMTP_HOST", ""),
		SMTPPort:            getEnvInt("SMTP_PORT", 587),
		SMTPUsername:        getEnv("SMTP_USERNAME", ""),
		SMTPPassword:        getEnv("SMTP_PASSWORD", ""),
		SMTPFrom:            getEnv("SMTP_FROM", "วิเศษสุขนครคอนโด <no-reply@wisetsuk.local>"),
		SMTPTLS:             strings.ToLower(getEnv("SMTP_TLS", "starttls")),
		PasswordResetSecret: getEnv("PASSWORD_RESET_SECRET", ""),
	}

	if cfg.DatabaseURL == "" {
		return nil, fmt.Errorf("config: ต้องกำหนด DATABASE_URL")
	}
	if len(cfg.JWTSecret) < 32 {
		return nil, fmt.Errorf("config: ต้องกำหนด JWT_SECRET ความยาวอย่างน้อย 32 ตัวอักษร")
	}
	for _, p := range cfg.TrustedProxies {
		if !isIPOrCIDR(p) {
			return nil, fmt.Errorf("config: TRUSTED_PROXIES ต้องเป็น IP หรือ CIDR คั่นด้วยจุลภาค (ค่าที่ผิด: %q)", p)
		}
	}
	if err := cfg.validateMail(); err != nil {
		return nil, err
	}
	return cfg, nil
}

// validateMail ตรวจค่าส่งอีเมลและกุญแจรหัสรีเซ็ต (AC-23)
// production ที่ส่งอีเมลไม่ได้ = member ขอรหัสแล้วไม่มีวันได้ จึงต้องล้มตั้งแต่ตอน start
func (c *Config) validateMail() error {
	switch c.SMTPTLS {
	case "starttls", "tls", "none":
	default:
		return fmt.Errorf("config: SMTP_TLS ต้องเป็น starttls, tls หรือ none (ค่าที่ผิด: %q)", c.SMTPTLS)
	}

	if c.IsProduction() {
		if c.SMTPHost == "" {
			return fmt.Errorf("config: production ต้องกำหนด SMTP_HOST (ใช้ส่งรหัสลืมรหัสผ่าน)")
		}
		if os.Getenv("SMTP_FROM") == "" {
			return fmt.Errorf("config: production ต้องกำหนด SMTP_FROM เป็นที่อยู่ที่ผู้ให้บริการ SMTP ยอมให้ส่ง")
		}
		if len(c.PasswordResetSecret) < 32 {
			return fmt.Errorf("config: production ต้องกำหนด PASSWORD_RESET_SECRET ความยาวอย่างน้อย 32 ตัวอักษร")
		}
		return nil
	}

	if c.PasswordResetSecret == "" {
		c.PasswordResetSecret = c.JWTSecret
	}
	return nil
}

func isIPOrCIDR(s string) bool {
	if net.ParseIP(s) != nil {
		return true
	}
	_, _, err := net.ParseCIDR(s)
	return err == nil
}

func (c *Config) IsProduction() bool { return c.Env == "production" }

func getEnv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return fallback
}

func splitAndTrim(s string) []string {
	parts := strings.Split(s, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return out
}
