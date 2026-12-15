// Package server ประกอบ module ทั้งหมดเข้าด้วยกันแล้วสร้าง HTTP server
//
// นี่คือที่เดียวที่รู้ว่ามี module อะไรบ้างและ module ไหนพึ่งพากันอย่างไร
// ตัว module เองไม่รู้จัก server ส่วนการผูก URL ทั้งหมดอยู่ที่ package routes
package server

import (
	"net/http"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"backend/internal/auth"
	"backend/internal/config"
	"backend/internal/database"
	"backend/internal/modules/account"
	"backend/internal/modules/booking"
	"backend/internal/modules/branch"
	"backend/internal/modules/reporting"
	"backend/internal/modules/room"
	"backend/internal/oauth"
	"backend/internal/shared/audit"
	"backend/internal/storage"
)

// Server คือ module ทุกตัวที่ต่อสายเรียบร้อยแล้ว พร้อมของกลางที่ชั้น route ต้องใช้
type Server struct {
	Config *config.Config
	Auth   *auth.Manager
	// Assets เก็บรูปสาขา/ห้องไว้ในฐานข้อมูล ชั้น route ใช้เสิร์ฟ GET /files/:assetID
	Assets *storage.DBStore

	Account   *account.Module
	Branch    *branch.Module
	Room      *room.Module
	Booking   *booking.Module
	Reporting *reporting.Module
}

func New(cfg *config.Config, pool *pgxpool.Pool, _ *storage.LocalStore) *Server {
	db := database.NewTxManager(pool)
	rec := audit.NewRecorder(db)
	authMgr := auth.NewManager(cfg.JWTSecret, cfg.AccessTokenTTL, cfg.RefreshTokenTTL, cfg.BcryptCost)

	// รูปสาขา/ห้อง/โปรไฟล์เก็บใน assets (สาธารณะ) ส่วนสลิปโอนเงินอยู่ใน payment_slips ของ booking (ตรวจสิทธิ์)
	// LocalStore (ดิสก์) ไม่มี module ไหนเขียนแล้ว · /uploads ยังเสิร์ฟรูปตัวอย่างเดิมจาก UPLOAD_DIR โดยตรง
	assets := storage.NewDBStore(db, cfg.PublicBaseURL, cfg.MaxUploadBytes)

	// ลำดับการสร้างคือลำดับการพึ่งพา:
	//   branch  -> ไม่พึ่งใคร
	//   account -> ใช้ branch ตรวจว่าสาขาที่จะผูกให้แอดมินมีจริง
	//   room    -> ไม่พึ่งใคร
	//   booking -> ใช้ room (ล็อก/ตรวจว่าง), branch (ค่าธรรมเนียม), account (แจ้งเตือน)
	// ผู้ให้บริการล็อกอินภายนอก — เปิดเฉพาะเจ้าที่ตั้ง client id/secret ไว้ครบ
	oauthMgr := oauth.New(oauth.Config{
		GoogleClientID:       cfg.GoogleClientID,
		GoogleClientSecret:   cfg.GoogleClientSecret,
		FacebookClientID:     cfg.FacebookClientID,
		FacebookClientSecret: cfg.FacebookClientSecret,
		CallbackBaseURL:      cfg.PublicBaseURL,
	})
	web := account.WebConfig{
		FrontendCallbackURL: cfg.FrontendOAuthCallbackURL,
		// cookie ที่ตั้ง Secure ไว้จะไม่ถูกส่งกลับมาบน http ธรรมดา ตอน dev จึงต้องปิด
		SecureCookies: cfg.IsProduction(),
	}

	branchMod := branch.New(db, rec, assets)
	accountMod := account.New(db, authMgr, rec, branchMod.Service, oauthMgr, web, cfg.StaffDefaultPassword, assets)
	roomMod := room.New(db, rec, assets)
	bookingMod := booking.New(db, roomMod.Service, branchMod.Service, accountMod.Service, rec, cfg.PublicBaseURL, cfg.MaxUploadBytes)
	reportingMod := reporting.New(db, roomMod.Service, bookingMod.Service)

	return &Server{
		Config: cfg, Auth: authMgr, Assets: assets,
		Account:   accountMod,
		Branch:    branchMod,
		Room:      roomMod,
		Booking:   bookingMod,
		Reporting: reportingMod,
	}
}

// NewHTTPServer ตั้งค่า timeout ที่จำเป็นเพื่อกัน slowloris
func NewHTTPServer(addr string, handler http.Handler) *http.Server {
	return &http.Server{
		Addr:              addr,
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
		MaxHeaderBytes:    1 << 20,
	}
}
