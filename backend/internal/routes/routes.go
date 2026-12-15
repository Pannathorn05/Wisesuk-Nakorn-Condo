// Package routes ประกอบ route ทั้งหมดของ API เข้าเป็น http.Handler เดียว
//
// นี่คือที่เดียวที่รู้โครงสร้าง URL ทั้งระบบ (/api/v1, /admin, /superadmin)
// และรู้ว่า module ไหนขึ้นที่ระดับสิทธิ์ใด
// ส่วน endpoint รายตัวยังอยู่ใน router.go ของแต่ละ module — เพิ่ม endpoint ไม่ต้องแก้ไฟล์นี้
package routes

import (
	"net/http"
	"path"
	"strings"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"backend/internal/httpx"
	mw "backend/internal/middleware"
	"backend/internal/server"
	"backend/internal/shared/types"
)

// New ผูก route ตามสิทธิ์ 4 ระดับใน prototype:
// Guest (สาธารณะ) / Member / Admin / Super Admin
func New(s *server.Server) http.Handler {
	if s.Config.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	// ใช้ gin.New() ไม่ใช่ gin.Default() เพราะเรามี Logger/Recoverer ของตัวเอง
	// ที่เขียน log ผ่าน slog และตอบ error เป็น JSON รูปแบบเดียวกับทั้งระบบ
	r := gin.New()

	// เชื่อ X-Forwarded-For / X-Real-IP เฉพาะคำขอที่มาจาก proxy ใน TRUSTED_PROXIES
	// ไม่ตั้ง = ไม่มี proxy ใด ๆ ถูกเชื่อ header จึงปลอม IP ไม่ได้ (ดู middleware.ClientIP)
	// ค่าถูกตรวจรูปแบบแล้วใน config.Load จึงไม่ควรพังตรงนี้ ถ้าพังให้ตายตั้งแต่ตอนสร้าง router
	if err := r.SetTrustedProxies(s.Config.TrustedProxies); err != nil {
		panic("routes: TRUSTED_PROXIES ไม่ถูกต้อง: " + err.Error())
	}
	r.HandleMethodNotAllowed = true

	r.Use(mw.RequestID())
	r.Use(mw.Recoverer())
	r.Use(mw.Logger())
	r.Use(cors.New(cors.Config{
		AllowOrigins:     s.Config.AllowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Accept", "Authorization", "Content-Type", "X-Request-ID"},
		ExposeHeaders:    []string{"X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           300 * time.Second,
	}))

	r.NoRoute(func(c *gin.Context) {
		httpx.Error(c, httpx.ErrNotFound)
	})
	r.NoMethod(func(c *gin.Context) {
		httpx.Error(c, httpx.ErrMethodNotAllowed)
	})

	r.GET("/health", func(c *gin.Context) {
		httpx.JSON(c, http.StatusOK, gin.H{"status": "healthy", "time": time.Now().UTC()})
	})

	// รูปสาขา/ห้องที่เก็บไว้ในฐานข้อมูล เสิร์ฟแบบ read-only
	//
	// รับ HEAD ด้วยเพื่อให้เท่ากับ /uploads/* ที่ http.FileServer รองรับอยู่แล้ว
	// (เบราว์เซอร์โหลด <img> ด้วย GET แต่ตัวตรวจลิงก์และ proxy บางตัวยิง HEAD)
	// net/http ตัด body ให้เองเมื่อ method เป็น HEAD จึงใช้ handler ตัวเดียวกันได้
	r.GET("/files/:assetID", s.Assets.Serve)
	r.HEAD("/files/:assetID", s.Assets.Serve)

	// ไฟล์ที่อัปโหลด (สลิป) เสิร์ฟแบบ read-only
	r.GET("/uploads/*filepath", serveUpload(s.Config.UploadDir))

	v1 := r.Group("/api/v1")

	// ============================================ สาธารณะ (Guest)
	public := v1.Group("")
	s.Account.PublicRoutes(public)
	s.Branch.PublicRoutes(public)
	s.Room.PublicRoutes(public)

	// ============================================ ต้องเข้าสู่ระบบ
	authed := v1.Group("")
	authed.Use(mw.Authenticate(s.Auth, s.Account.Service))

	s.Account.AuthedRoutes(authed)
	s.Booking.SharedRoutes(authed)

	// -------------------------------------- สมาชิก (Member)
	member := authed.Group("")
	member.Use(mw.RequireRole(types.RoleMember))
	s.Booking.MemberRoutes(member)

	// -------------------------------------- ผู้ดูแลระบบ (Admin + Super Admin)
	admin := authed.Group("/admin")
	admin.Use(mw.RequireRole(types.RoleAdmin, types.RoleSuperAdmin))

	s.Reporting.AdminRoutes(admin)
	s.Booking.AdminRoutes(admin)
	s.Room.AdminRoutes(admin)
	s.Branch.AdminRoutes(admin)
	s.Account.AdminRoutes(admin)

	// -------------------------------------- หัวหน้าผู้ดูแลระบบ (Super Admin)
	superAdmin := authed.Group("/superadmin")
	superAdmin.Use(mw.RequireRole(types.RoleSuperAdmin))

	s.Account.SuperAdminRoutes(superAdmin)
	s.Branch.SuperAdminRoutes(superAdmin)

	return r
}

// serveUpload เสิร์ฟไฟล์ใน uploadDir แบบ read-only และกันไม่ให้ไล่ดูรายชื่อไฟล์ทั้งโฟลเดอร์
//
// โฟลเดอร์ slips/ ไม่เสิร์ฟเด็ดขาด: สลิปเก่าที่ค้างบนดิสก์มีชื่อและเลขบัญชีจริงของลูกค้า
// สลิปปัจจุบันอยู่ในตาราง payment_slips และเปิดผ่านช่องทางที่ตรวจสิทธิ์เท่านั้น (AC-17)
func serveUpload(uploadDir string) gin.HandlerFunc {
	fileServer := http.StripPrefix("/uploads/", http.FileServer(http.Dir(uploadDir)))
	return func(c *gin.Context) {
		p := c.Param("filepath")
		if p == "" || p == "/" || p[len(p)-1] == '/' || isPrivateUpload(p) {
			httpx.Error(c, httpx.ErrNotFound)
			return
		}
		fileServer.ServeHTTP(c.Writer, c.Request)
	}
}

// isPrivateUpload ตรวจจากพาธที่ clean แล้ว กันการอ้อมด้วย ../ หรือ // และไม่สนตัวพิมพ์
// เพราะดิสก์บางระบบ (Windows, macOS) มองว่า SLIPS กับ slips คือโฟลเดอร์เดียวกัน
func isPrivateUpload(p string) bool {
	clean := strings.ToLower(path.Clean("/" + p))
	return clean == "/slips" || strings.HasPrefix(clean, "/slips/")
}
