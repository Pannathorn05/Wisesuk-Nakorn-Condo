package account

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"backend/internal/auth"
	"backend/internal/database"
	"backend/internal/httpx"
	"backend/internal/middleware"
	"backend/internal/oauth"
	"backend/internal/shared/access"
	"backend/internal/shared/audit"
	"backend/internal/shared/types"
	"backend/internal/validate"
)

// BranchChecker คือสิ่งเดียวที่ module นี้ต้องรู้เกี่ยวกับ module branch
// ประกาศไว้ฝั่งผู้ใช้งานตามธรรมเนียม Go เพื่อไม่ให้ผูกกันตรง ๆ
type BranchChecker interface {
	Exists(ctx context.Context, id types.BranchID) (bool, error)
}

type Service struct {
	repo     *Repository
	tx       *database.TxManager
	security *auth.Manager
	audit    *audit.Recorder
	branches BranchChecker
	// defaultPassword คือรหัสผ่านตั้งต้นของบัญชีผู้ดูแลที่หัวหน้าผู้ดูแลสร้างให้
	// (STAFF_DEFAULT_PASSWORD) ใช้คู่กับธง must_change_password เสมอ
	defaultPassword string
}

func NewService(repo *Repository, tx *database.TxManager, sec *auth.Manager, rec *audit.Recorder,
	branches BranchChecker, defaultPassword string) *Service {
	return &Service{repo: repo, tx: tx, security: sec, audit: rec,
		branches: branches, defaultPassword: defaultPassword}
}

// errInvalidCredentials ใช้ข้อความเดียวกันทั้งกรณีอีเมลผิดและรหัสผ่านผิด
// เพื่อไม่ให้ผู้โจมตีเดาได้ว่าอีเมลใดมีอยู่ในระบบ
var errInvalidCredentials = httpx.ErrInvalidCredentials

// ---------------------------------------------------------------- auth

type RegisterInput struct {
	Email      string `json:"email"`
	Password   string `json:"password"`
	NamePrefix string `json:"name_prefix"`
	FirstName  string `json:"first_name"`
	LastName   string `json:"last_name"`
	Phone      string `json:"phone"`
}

// requirePrefix ใช้ตอนสร้างบัญชี — ต้องเลือก 1 ใน 4 ค่า ค่าว่างไม่ผ่าน
func requirePrefix(v *validate.Validator, value string) NamePrefix {
	p := NamePrefix(value)
	v.Check(p.Valid(), "name_prefix", msgNamePrefix)
	return p
}

// optionalPrefix ใช้ตอนแก้ไข — ไม่ส่งมา (nil) = คงค่าเดิม ส่งมาต้องเป็น 1 ใน 4 ค่า
// หน้าเว็บที่ยังไม่มีช่องนี้จึงไม่ล้างค่าที่ผู้ใช้เลือกไว้ทิ้ง
func optionalPrefix(v *validate.Validator, value *string) *NamePrefix {
	if value == nil {
		return nil
	}
	p := requirePrefix(v, *value)
	return &p
}

func (s *Service) Register(ctx context.Context, in RegisterInput, ip string) (*TokenPair, error) {
	v := validate.New()
	email := v.Email("email", in.Email)
	v.Password("password", in.Password)
	prefix := requirePrefix(v, in.NamePrefix)
	firstName := v.Required("first_name", in.FirstName)
	lastName := v.Required("last_name", in.LastName)
	phone := v.Phone("phone", in.Phone, true)
	v.MaxLen("first_name", firstName, 100)
	v.MaxLen("last_name", lastName, 100)
	if err := v.Err(); err != nil {
		return nil, err
	}

	exists, err := s.repo.EmailExists(ctx, email)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if exists {
		return nil, httpx.ValidationFailed(map[string]string{"email": "อีเมลนี้ถูกใช้งานแล้ว"})
	}

	hash, err := s.security.HashPassword(in.Password)
	if err != nil {
		return nil, httpx.ErrInternal.Wrap(err)
	}

	user, err := s.repo.Create(ctx, CreateUserParams{
		Email: email, PasswordHash: hash, NamePrefix: prefix,
		FirstName: firstName, LastName: lastName, Phone: phone,
		Role: types.RoleMember,
	})
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identityOf(user), "auth.register", "user", user.ID.String(), map[string]any{"email": user.Email}, ip)
	return s.issueTokens(ctx, user)
}

type LoginInput struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

// เพดานของ rate limit ที่ POST /auth/login (AC-2)
//
// นับสองชั้น: รายคู่ (อีเมล, IP) กัน brute force บัญชีเดียว และราย IP กันการไล่เดาหลายบัญชี
// ไม่นับรายอีเมลอย่างเดียว เพราะจะเปิดช่องให้คนอื่นล็อกบัญชีเหยื่อจากเครื่องตัวเองได้
const (
	loginWindow              = 15 * time.Minute
	maxLoginFailuresPerEmail = 5
	maxLoginFailuresPerIP    = 20
)

func (s *Service) Login(ctx context.Context, in LoginInput, ip string) (*TokenPair, error) {
	// ตรวจเพดานก่อนแตะบัญชีใด ๆ — ถูกจำกัดแล้วต้องได้ 429 เหมือนกันทั้งอีเมลที่มีและไม่มี
	// และแม้รหัสผ่านที่ส่งมาจะถูก ไม่งั้นผู้โจมตีรู้ได้ทันทีว่าเดาถูกแล้ว
	if err := s.checkLoginLimit(ctx, in.Email, ip); err != nil {
		// อ่านบัญชีเพื่อบันทึกว่าใครโดนไล่เดา ไม่กระทบคำตอบ 429 ที่ต้องเหมือนกันทุกกรณี
		user, _ := s.repo.GetByEmail(ctx, in.Email)
		s.recordLoginFailed(ctx, in.Email, user, "rate_limited", ip)
		return nil, err
	}

	user, err := s.repo.GetByEmail(ctx, in.Email)
	if err != nil {
		if errors.Is(err, database.ErrNotFound) {
			s.security.DummyVerify(in.Password)
			s.recordLoginFailed(ctx, in.Email, nil, "unknown_email", ip)
			return nil, s.loginFailed(ctx, in.Email, ip)
		}
		return nil, access.MapErr(err)
	}

	// บัญชีที่สมัครผ่าน Google/Facebook มี password_hash เป็นค่าว่าง เข้าด้วยรหัสผ่านไม่ได้
	// จนกว่าจะตั้งรหัสผ่านของตัวเอง เช็คตรงนี้ให้ชัดแทนที่จะพึ่งว่า bcrypt จะตกเอง
	if user.PasswordHash == "" {
		s.security.DummyVerify(in.Password)
		s.recordLoginFailed(ctx, in.Email, user, "no_password", ip)
		return nil, s.loginFailed(ctx, in.Email, ip)
	}
	if !s.security.VerifyPassword(user.PasswordHash, in.Password) {
		s.recordLoginFailed(ctx, in.Email, user, "wrong_password", ip)
		return nil, s.loginFailed(ctx, in.Email, ip)
	}
	if err := usable(user); err != nil {
		s.recordLoginFailed(ctx, in.Email, user, "account_disabled", ip)
		return nil, err
	}

	_ = s.repo.ClearLoginFailures(ctx, in.Email, ip)
	_ = s.repo.TouchLastLogin(ctx, user.ID)
	s.record(ctx, identityOf(user), "auth.login", "user", user.ID.String(), map[string]any{"email": user.Email}, ip)
	return s.issueTokens(ctx, user)
}

// checkLoginLimit คืน 429 เมื่อคู่ (อีเมล, IP) หรือ IP นี้ล้มเหลวครบเพดานในหน้าต่างเวลา
func (s *Service) checkLoginLimit(ctx context.Context, email, ip string) error {
	f, err := s.repo.CountLoginFailures(ctx, email, ip, loginWindow)
	if err != nil {
		return access.MapErr(err)
	}

	// Retry-After = เวลาจนความล้มเหลวครั้งเก่าสุดหลุดหน้าต่าง ตัวนับจึงลดต่ำกว่าเพดาน
	// ถ้าติดทั้งสองชั้น ต้องรอชั้นที่นานกว่า
	limited, retry := false, 0
	if f.ForEmail >= maxLoginFailuresPerEmail {
		limited, retry = true, f.ForEmailRetry
	}
	if f.ForIP >= maxLoginFailuresPerIP {
		limited, retry = true, max(retry, f.ForIPRetry)
	}
	if !limited {
		return nil
	}

	minutes := (max(retry, 1) + 59) / 60
	return httpx.TooManyRequests(
		"เข้าสู่ระบบผิดหลายครั้งเกินไป กรุณาลองใหม่ใน "+strconv.Itoa(minutes)+" นาที", retry)
}

// loginFailed บันทึกความล้มเหลวแล้วคืน invalid_credentials
// บันทึกไม่สำเร็จไม่ทำให้คำตอบเปลี่ยน — ผู้ใช้ต้องได้ข้อความเดิมเสมอ
func (s *Service) loginFailed(ctx context.Context, email, ip string) error {
	_ = s.repo.RecordLoginFailure(ctx, email, ip, loginWindow)
	return errInvalidCredentials
}

// maxLoggedEmail กันไม่ให้ช่องอีเมลยาว ๆ ที่ผู้โจมตีส่งมาไปบวม activity log (อีเมลจริงยาวไม่เกิน 254)
const maxLoggedEmail = 254

// recordLoginFailed บันทึก auth.login_failed (AC-13)
//
// user = nil คืออีเมลไม่มีในระบบ ไม่รู้ว่าใคร จึงไม่มีผู้กระทำและบทบาท (DB ยอมให้เฉพาะการกระทำนี้)
// มีบัญชี → ผูกกับบัญชีนั้นและสาขาของบัญชี ผู้ดูแลสาขาจึงเห็นว่าบัญชีในสาขาตัวเองถูกไล่เดารหัส
// ห้ามใส่รหัสผ่านที่พิมพ์มาลง detail เด็ดขาด
func (s *Service) recordLoginFailed(ctx context.Context, email string, user *User, reason, ip string) {
	email = strings.TrimSpace(email)
	if r := []rune(email); len(r) > maxLoggedEmail {
		email = string(r[:maxLoggedEmail])
	}
	entry := audit.Entry{
		Action: "auth.login_failed", EntityType: "user",
		Detail: map[string]any{"email": email, "reason": reason}, IPAddress: ip,
	}
	if user != nil {
		identity := identityOf(user)
		entry.ActorID, entry.ActorRole, entry.ActorName = &identity.UserID, identity.Role, identity.Name
		entry.BranchID, entry.EntityID = identity.BranchID, user.ID.String()
	}
	s.audit.Record(ctx, entry)
}

// Refresh หมุน refresh token: ใบเดิมถูกเพิกถอนทันทีและออกใบใหม่แทน
func (s *Service) Refresh(ctx context.Context, refreshToken string) (*TokenPair, error) {
	if refreshToken == "" {
		return nil, httpx.ErrUnauthorized
	}

	userID, err := s.repo.ConsumeRefreshToken(ctx, auth.HashRefreshToken(refreshToken))
	if err != nil {
		if errors.Is(err, database.ErrNotFound) {
			return nil, httpx.ErrUnauthorized
		}
		return nil, access.MapErr(err)
	}

	user, err := s.repo.GetByID(ctx, userID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if usable(user) != nil {
		return nil, httpx.ErrUnauthorized
	}
	return s.issueTokens(ctx, user)
}

// errNoBranch คือ admin ที่ถูกปลดออกจากสาขาแล้วยังไม่ได้รับมอบหมายใหม่ (AC-53)
// ใช้รหัสเดียวกับบัญชีถูกระงับ เพราะผลคือใช้งานไม่ได้เหมือนกัน ต่างกันแค่ข้อความ
var errNoBranch = httpx.NewError(http.StatusForbidden, httpx.CodeAccountDisabled,
	"บัญชีนี้ยังไม่ได้กำหนดสาขา กรุณาติดต่อหัวหน้าผู้ดูแลระบบ")

// usable บอกว่าบัญชีนี้ออก token ให้ได้หรือไม่ — ถูกระงับ หรือเป็น admin ที่ไม่มีสาขา = ไม่ได้
func usable(user *User) error {
	if !user.IsActive {
		return httpx.ErrAccountDisabled
	}
	if user.Role == types.RoleAdmin && user.BranchID == nil {
		return errNoBranch
	}
	return nil
}

// Logout เพิกถอน refresh token · token ว่าง ใช้ไม่ได้ หรือถูกเพิกถอนไปแล้ว ถือว่าสำเร็จแต่ไม่บันทึก
// (ไม่มีเจ้าของให้ผูก และกันไม่ให้ใครยิงซ้ำเพื่อปั่น activity log)
func (s *Service) Logout(ctx context.Context, refreshToken, ip string) error {
	if refreshToken == "" {
		return nil
	}
	userID, err := s.repo.RevokeRefreshToken(ctx, auth.HashRefreshToken(refreshToken))
	if errors.Is(err, database.ErrNotFound) {
		return nil
	}
	if err != nil {
		return access.MapErr(err)
	}
	if user, err := s.repo.GetByID(ctx, userID); err == nil {
		s.record(ctx, identityOf(user), "auth.logout", "user", user.ID.String(), nil, ip)
	}
	return nil
}

func (s *Service) issueTokens(ctx context.Context, user *User) (*TokenPair, error) {
	accessToken, expiresAt, err := s.security.IssueAccessToken(auth.Subject{
		UserID: user.ID, Role: user.Role, Name: user.FullName(), BranchID: user.BranchID,
	})
	if err != nil {
		return nil, httpx.ErrInternal.Wrap(err)
	}

	plain, hash, err := auth.NewRefreshToken()
	if err != nil {
		return nil, httpx.ErrInternal.Wrap(err)
	}
	if err := s.repo.StoreRefreshToken(ctx, user.ID, hash, time.Now().Add(s.security.RefreshTTL())); err != nil {
		return nil, access.MapErr(err)
	}

	return &TokenPair{
		AccessToken:  accessToken,
		RefreshToken: plain,
		ExpiresAt:    expiresAt,
		TokenType:    "Bearer",
		User:         user,
	}, nil
}

// ---------------------------------------------------------------- oauth

// oauthCodeTTL สั้นมากโดยตั้งใจ โค้ดนี้มีชีวิตแค่ช่วงที่เบราว์เซอร์ redirect จาก
// callback ของ backend ไปหน้า frontend แล้วยิงกลับมาแลก ซึ่งกินเวลาไม่กี่วินาที
const oauthCodeTTL = 2 * time.Minute

// ErrOAuthCodeInvalid คือโค้ดแลก token ที่หมดอายุ ถูกใช้ไปแล้ว หรือไม่เคยมีอยู่
var ErrOAuthCodeInvalid = httpx.NewError(http.StatusUnauthorized, httpx.CodeUnauthorized,
	"ลิงก์เข้าสู่ระบบหมดอายุแล้ว กรุณาลองใหม่อีกครั้ง")

// LoginWithProvider คือปลายทางของ OAuth callback ทั้งหมด คืนโค้ดใช้ครั้งเดียวให้ handler
// เอาไปแนบกับ URL ที่ redirect กลับไปหา frontend
//
// ลำดับการตัดสินใจ (สำคัญกว่าตัวโค้ด):
//  1. เจอ identity ที่ผูกไว้แล้ว → เข้าสู่ระบบเลย
//  2. ไม่เจอ แต่มีอีเมลนี้ในระบบ → ผูกบัญชีภายนอกเข้ากับบัญชีเดิม (อีเมลถูกยืนยันจาก
//     provider มาแล้วตั้งแต่ชั้น oauth ไม่งั้นจะสวมบัญชีคนอื่นได้)
//  3. ไม่เจอทั้งคู่ → สมัครสมาชิกใหม่ ได้สิทธิ์ member เสมอ
//
// ทั้งสามทางต้องจบในทรานแซกชันเดียว ถ้าออกโค้ดไม่สำเร็จก็ต้องไม่มีผู้ใช้ใหม่ค้างไว้
func (s *Service) LoginWithProvider(ctx context.Context, p oauth.Profile, ip string) (string, error) {
	plain, hash, err := auth.NewRefreshToken()
	if err != nil {
		return "", httpx.ErrInternal.Wrap(err)
	}

	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		user, action, err := s.resolveOAuthUser(ctx, p)
		if err != nil {
			return err
		}
		if err := usable(user); err != nil {
			return err
		}

		_ = s.repo.TouchLastLogin(ctx, user.ID)
		s.record(ctx, identityOf(user), action, "user", user.ID.String(),
			map[string]any{"provider": p.Provider, "email": user.Email}, ip)

		return s.repo.StoreOAuthCode(ctx, user.ID, hash, time.Now().Add(oauthCodeTTL))
	})
	if err != nil {
		return "", access.MapErr(err)
	}
	return plain, nil
}

// resolveOAuthUser หาบัญชีที่ตรงกับโปรไฟล์ หรือสร้างใหม่ถ้ายังไม่มี
// คืนชื่อ action ของ audit log มาด้วยเพราะผู้เรียกแยกไม่ออกว่าเพิ่งสมัครหรือเข้าสู่ระบบเฉย ๆ
func (s *Service) resolveOAuthUser(ctx context.Context, p oauth.Profile) (*User, string, error) {
	user, err := s.repo.GetByIdentity(ctx, p.Provider, p.Subject)
	if err == nil {
		return user, "auth.oauth_login", nil
	}
	if !errors.Is(err, database.ErrNotFound) {
		return nil, "", err
	}

	// อีเมลเดิมมีอยู่แล้ว = เคยสมัครด้วยรหัสผ่าน หรือเคยเข้าด้วย provider อีกเจ้า
	user, err = s.repo.GetByEmail(ctx, p.Email)
	if err == nil {
		if err := s.repo.LinkIdentity(ctx, user.ID, p.Provider, p.Subject, p.Email); err != nil {
			return nil, "", err
		}
		return user, "auth.oauth_link", nil
	}
	if !errors.Is(err, database.ErrNotFound) {
		return nil, "", err
	}

	// PasswordHash เป็นค่าว่าง = ยังไม่มีรหัสผ่าน ตั้งเองภายหลังได้ที่ POST /me/password
	user, err = s.repo.Create(ctx, CreateUserParams{
		Email:        p.Email,
		PasswordHash: "",
		FirstName:    oauthName(p.FirstName, p.Email),
		LastName:     p.LastName,
		Role:         types.RoleMember,
	})
	if err != nil {
		return nil, "", err
	}
	if err := s.repo.LinkIdentity(ctx, user.ID, p.Provider, p.Subject, p.Email); err != nil {
		return nil, "", err
	}
	return user, "auth.oauth_register", nil
}

// ExchangeOAuthCode แลกโค้ดใช้ครั้งเดียวเป็น token pair จริง
func (s *Service) ExchangeOAuthCode(ctx context.Context, code string) (*TokenPair, error) {
	if code == "" {
		return nil, ErrOAuthCodeInvalid
	}

	userID, err := s.repo.ConsumeOAuthCode(ctx, auth.HashRefreshToken(code))
	if err != nil {
		if errors.Is(err, database.ErrNotFound) {
			return nil, ErrOAuthCodeInvalid
		}
		return nil, access.MapErr(err)
	}

	user, err := s.repo.GetByID(ctx, userID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := usable(user); err != nil {
		return nil, err
	}
	return s.issueTokens(ctx, user)
}

// oauthName กัน first_name ว่างเปล่าเมื่อ provider ไม่ส่งชื่อมาให้ ใช้ส่วนหน้าของอีเมลแทน
// ผู้ใช้แก้ชื่อจริงเองได้ที่หน้าโปรไฟล์
func oauthName(name, email string) string {
	if name = strings.TrimSpace(name); name != "" {
		return name
	}
	if i := strings.Index(email, "@"); i > 0 {
		return email[:i]
	}
	return "ผู้ใช้"
}

// ---------------------------------------------------------------- profile

// CurrentIdentity ทำให้ Service ใช้เป็น middleware.Accounts ได้ — ถูกเรียกทุกคำขอที่มี token
// GetByID กรองบัญชีที่ถูก soft delete ออกให้แล้ว ส่วนบัญชีที่ถูกระงับกรองตรงนี้
func (s *Service) CurrentIdentity(ctx context.Context, id types.UserID) (middleware.Identity, bool, error) {
	user, err := s.repo.GetByID(ctx, id)
	if errors.Is(err, database.ErrNotFound) {
		return middleware.Identity{}, false, nil
	}
	if err != nil {
		return middleware.Identity{}, false, err
	}
	if !user.IsActive {
		return middleware.Identity{}, false, nil
	}
	return identityOf(user), true, nil
}

func (s *Service) Me(ctx context.Context, userID types.UserID) (*User, error) {
	user, err := s.repo.GetByID(ctx, userID)
	return user, access.MapErr(err)
}

type UpdateProfileInput struct {
	NamePrefix *string `json:"name_prefix"` // ไม่ส่ง = คงค่าเดิม
	FirstName  string  `json:"first_name"`
	LastName   string  `json:"last_name"`
	Phone      string  `json:"phone"`
	AvatarURL  *string `json:"avatar_url"`
}

func (s *Service) UpdateProfile(ctx context.Context, identity middleware.Identity, in UpdateProfileInput, ip string) (*User, error) {
	v := validate.New()
	prefix := optionalPrefix(v, in.NamePrefix)
	firstName := v.Required("first_name", in.FirstName)
	lastName := v.Required("last_name", in.LastName)
	phone := v.Phone("phone", in.Phone, true)
	v.MaxLen("first_name", firstName, 100)
	v.MaxLen("last_name", lastName, 100)
	if err := v.Err(); err != nil {
		return nil, err
	}

	before, err := s.repo.GetByID(ctx, identity.UserID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	user, err := s.repo.UpdateProfile(ctx, identity.UserID, UpdateProfileParams{
		NamePrefix: prefix, FirstName: firstName, LastName: lastName, Phone: phone, AvatarURL: in.AvatarURL,
	})
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, "user.update_profile", "user", user.ID.String(), map[string]any{
		"changes": audit.Changes(profileFields(before), profileFields(user)),
	}, ip)
	return user, nil
}

// SetAvatar ตั้งรูปโปรไฟล์จากไฟล์ที่อัปโหลดผ่าน POST /me/avatar (url คือ /files/:id ที่เก็บแล้ว)
//
// บันทึกเป็น user.update_profile เหมือนแก้โปรไฟล์ เพราะเป็นการแก้ฟิลด์เดียวกัน (avatar_url)
// รูปเก่าไม่ถูกลบจากตาราง assets — แถวหนึ่งถูกใช้ร่วมได้หลายที่ (dedup ด้วย checksum) ลบเองไม่ปลอดภัย
func (s *Service) SetAvatar(ctx context.Context, identity middleware.Identity, url, ip string) (*User, error) {
	before, err := s.repo.GetByID(ctx, identity.UserID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	// ค่าเดิมอยู่แล้ว (ลบตอนไม่มีรูป หรืออัปโหลดไฟล์เดิมซ้ำ) → ไม่มีอะไรเปลี่ยน ไม่ต้องบันทึกประวัติ
	if before.AvatarURL == url {
		return before, nil
	}
	user, err := s.repo.UpdateAvatar(ctx, identity.UserID, url)
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, "user.update_profile", "user", user.ID.String(), map[string]any{
		"changes": audit.Changes(profileFields(before), profileFields(user)),
	}, ip)
	return user, nil
}

// RemoveAvatar ลบรูปโปรไฟล์ (DELETE /me/avatar) → avatar_url เป็นค่าว่าง
// ไฟล์ใน assets ไม่ถูกลบด้วยเหตุผลเดียวกับ SetAvatar
func (s *Service) RemoveAvatar(ctx context.Context, identity middleware.Identity, ip string) (*User, error) {
	return s.SetAvatar(ctx, identity, "", ip)
}

// profileFields คือฟิลด์ที่เจ้าของบัญชีแก้เองได้ ใช้ทำ detail.changes
func profileFields(u *User) map[string]any {
	return map[string]any{
		"name_prefix": string(u.NamePrefix),
		"first_name":  u.FirstName, "last_name": u.LastName, "phone": u.Phone, "avatar_url": u.AvatarURL,
	}
}

type ChangePasswordInput struct {
	CurrentPassword string `json:"current_password"`
	NewPassword     string `json:"new_password"`
	ConfirmPassword string `json:"confirm_password"`
}

// เพดานการกรอกรหัสผ่านเดิมผิดที่ POST /me/password (AC-29) · นับต่อบัญชี ดู 0014_password_change_attempts.sql
const (
	passwordChangeWindow      = 15 * time.Minute
	maxPasswordChangeFailures = 5
)

func (s *Service) ChangePassword(ctx context.Context, identity middleware.Identity, in ChangePasswordInput, ip string) error {
	user, err := s.repo.GetByID(ctx, identity.UserID)
	if err != nil {
		return access.MapErr(err)
	}

	// บัญชีที่เข้าระบบผ่าน Google/Facebook ยังไม่เคยมีรหัสผ่าน จะเรียกหา "รหัสผ่านเดิม"
	// จากเขาไม่ได้ endpoint เดียวกันนี้จึงทำหน้าที่ "ตั้งรหัสผ่านครั้งแรก" ไปด้วย
	hasPassword := user.PasswordHash != ""

	v := validate.New()
	if hasPassword {
		v.Required("current_password", in.CurrentPassword)
		v.Check(in.CurrentPassword != in.NewPassword, "new_password", "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านเดิม")
	}
	v.Password("new_password", in.NewPassword)
	v.Check(in.NewPassword == in.ConfirmPassword, "confirm_password", "รหัสผ่านยืนยันไม่ตรงกัน")
	if err := v.Err(); err != nil {
		return err
	}

	hash, err := s.security.HashPassword(in.NewPassword)
	if err != nil {
		return httpx.ErrInternal.Wrap(err)
	}

	// failure ไม่ว่าง = คำขอถูกปฏิเสธ แต่ธุรกรรมยังต้อง commit เพื่อเก็บตัวนับความผิดไว้
	var failure error
	var failed map[string]any
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		if err := s.repo.LockForPasswordChange(ctx, user.ID); err != nil {
			return err
		}
		if hasPassword {
			// ตรวจเพดานก่อนเทียบรหัส — ถูกจำกัดแล้วรหัสถูกก็ต้องได้ 429 ไม่งั้นผู้เดารู้ว่าเดาถูก
			count, retry, err := s.repo.CountPasswordChangeFailures(ctx, user.ID, passwordChangeWindow)
			if err != nil {
				return err
			}
			if count >= maxPasswordChangeFailures {
				minutes := (max(retry, 1) + 59) / 60
				failure = httpx.TooManyRequests(
					"กรอกรหัสผ่านเดิมผิดหลายครั้งเกินไป กรุณาลองใหม่ใน "+strconv.Itoa(minutes)+" นาที", retry)
				failed = map[string]any{"reason": "rate_limited", "sessions_revoked": false}
				return nil
			}
			if !s.security.VerifyPassword(user.PasswordHash, in.CurrentPassword) {
				n, err := s.repo.RecordPasswordChangeFailure(ctx, user.ID, ip, passwordChangeWindow)
				if err != nil {
					return err
				}
				// ครบเพดาน = มีคนไล่เดารหัสด้วย session ของบัญชีนี้ เตะทุก session ออก
				// ผู้เดาจะเหลือแค่ access token ที่ใช้ได้จนหมดอายุ ส่วนเจ้าของล็อกอินใหม่ด้วยรหัสเดิมได้
				revoked := n >= maxPasswordChangeFailures
				if revoked {
					if err := s.repo.RevokeAllRefreshTokens(ctx, user.ID); err != nil {
						return err
					}
				}
				failure = httpx.ValidationFailed(map[string]string{"current_password": "รหัสผ่านเดิมไม่ถูกต้อง"})
				failed = map[string]any{"reason": "wrong_password", "sessions_revoked": revoked}
				return nil
			}
		}

		if err := s.repo.UpdatePassword(ctx, user.ID, hash, false); err != nil {
			return err
		}
		// เปลี่ยนรหัสผ่านแล้วต้องเตะ session อื่นออกทั้งหมด
		if err := s.repo.RevokeAllRefreshTokens(ctx, user.ID); err != nil {
			return err
		}
		return s.repo.ClearPasswordChangeFailures(ctx, user.ID)
	})
	if err != nil {
		return access.MapErr(err)
	}
	if failure != nil {
		s.record(ctx, identity, "user.change_password_failed", "user", user.ID.String(), failed, ip)
		return failure
	}

	s.record(ctx, identity, "user.change_password", "user", user.ID.String(),
		map[string]any{"first_set": !hasPassword}, ip)
	return nil
}

// ---------------------------------------------------------------- notifications

func (s *Service) ListNotifications(ctx context.Context, userID types.UserID, limit int) ([]Notification, int, error) {
	items, unread, err := s.repo.ListNotifications(ctx, userID, limit)
	return items, unread, access.MapErr(err)
}

func (s *Service) MarkNotificationsRead(ctx context.Context, userID types.UserID, id *types.NotificationID) error {
	return access.MapErr(s.repo.MarkNotificationsRead(ctx, userID, id))
}

// Notify ให้ module อื่นส่งแจ้งเตือนถึงผู้ใช้ได้ (best-effort)
func (s *Service) Notify(ctx context.Context, userID types.UserID, title, body, link string) {
	_ = s.repo.CreateNotification(ctx, userID, title, body, link)
}

// ---------------------------------------------------------------- members

func (s *Service) ListMembers(ctx context.Context, search string, limit, offset int) ([]User, int, error) {
	users, total, err := s.repo.ListMembers(ctx, search, limit, offset)
	return users, total, access.MapErr(err)
}

// ---------------------------------------------------------------- staff (super admin)

func (s *Service) ListStaff(ctx context.Context) ([]User, error) {
	users, err := s.repo.ListStaff(ctx)
	return users, access.MapErr(err)
}

type CreateAdminInput struct {
	Email      string         `json:"email"`
	NamePrefix string         `json:"name_prefix"`
	FirstName  string         `json:"first_name"`
	LastName   string         `json:"last_name"`
	Phone      string         `json:"phone"`
	BranchID   types.BranchID `json:"branch_id"`
	// ReplaceCurrentAdmin = ยืนยันให้ปลดผู้ดูแลที่ดูแลสาขานี้อยู่ออกก่อน (AC-53)
	ReplaceCurrentAdmin bool `json:"replace_current_admin"`
}

// CreateAdmin สร้างบัญชีผู้ดูแลจากหน้า "เพิ่มผู้ดูแลใหม่"
//
// ฟอร์มไม่มีช่องรหัสผ่าน ระบบจึงตั้งรหัสตั้งต้นร่วมให้แล้วปักธง must_change_password
// เจ้าตัวต้องเปลี่ยนรหัสเองก่อนใช้งานจริง หัวหน้าผู้ดูแลจึงไม่เคยรู้รหัสผ่านของใคร
func (s *Service) CreateAdmin(ctx context.Context, identity middleware.Identity, in CreateAdminInput, ip string) (*User, error) {
	v := validate.New()
	email := v.Email("email", in.Email)
	prefix := requirePrefix(v, in.NamePrefix)
	firstName := v.Required("first_name", in.FirstName)
	lastName := v.Required("last_name", in.LastName)
	phone := v.Phone("phone", in.Phone, false)
	v.Check(in.BranchID != 0, "branch_id", "กรุณาเลือกสาขาที่รับผิดชอบ")
	if err := v.Err(); err != nil {
		return nil, err
	}

	// ยืนยันว่าสาขามีจริง จะได้ตอบข้อความที่เข้าใจง่ายแทน foreign key error
	ok, err := s.branches.Exists(ctx, in.BranchID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if !ok {
		return nil, httpx.ValidationFailed(map[string]string{"branch_id": "ไม่พบสาขาที่เลือก"})
	}

	exists, err := s.repo.EmailExists(ctx, email)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if exists {
		return nil, httpx.ValidationFailed(map[string]string{"email": "อีเมลนี้ถูกใช้งานแล้ว"})
	}

	if s.defaultPassword == "" {
		return nil, httpx.ErrInternal.Wrap(errNoDefaultPassword)
	}
	hash, err := s.security.HashPassword(s.defaultPassword)
	if err != nil {
		return nil, httpx.ErrInternal.Wrap(err)
	}

	branchID := in.BranchID
	var user *User
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		if err := s.claimBranch(ctx, identity, branchID, 0, in.ReplaceCurrentAdmin, ip); err != nil {
			return err
		}
		var err error
		user, err = s.repo.Create(ctx, CreateUserParams{
			Email: email, PasswordHash: hash, NamePrefix: prefix,
			FirstName: firstName, LastName: lastName, Phone: phone,
			Role: types.RoleAdmin, BranchID: &branchID, MustChangePassword: true,
		})
		return err
	})
	if err != nil {
		if database.IsUniqueViolation(err) {
			return nil, errBranchTaken
		}
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, "admin.create", "user", user.ID.String(),
		map[string]any{"email": email, "name": user.FullName(), "branch_id": branchID.String()}, ip)
	return user, nil
}

var (
	errNoDefaultPassword = errors.New("account: ยังไม่ได้ตั้ง STAFF_DEFAULT_PASSWORD")

	// สาขาหนึ่งมีผู้ดูแลได้คนเดียว — ดัก unique index uq_admin_per_branch ที่ DB
	// แล้วแปลงเป็นข้อความรายฟิลด์ แทนที่จะปล่อยเป็น 500
	// (ใช้เมื่อชนกันแบบแข่งเวลา ที่ไม่รู้ว่าใครได้สาขาไปก่อน ปกติจะได้ branchTaken ที่บอกชื่อ)
	errBranchTaken = httpx.ValidationFailed(map[string]string{
		"branch_id": "สาขานี้มีผู้ดูแลอยู่แล้ว หนึ่งสาขามีผู้ดูแลได้คนเดียว",
	})
)

// branchTaken บอกชื่อคนที่ดูแลสาขาอยู่ หน้าเว็บจะได้ถามยืนยันว่าจะย้ายคนนั้นออกหรือไม่ (AC-53)
func branchTaken(current *User) error {
	return httpx.ValidationFailed(map[string]string{
		"branch_id": "สาขานี้มี " + current.FullName() + " ดูแลอยู่ หนึ่งสาขามีผู้ดูแลได้คนเดียว",
	})
}

// claimBranch เตรียมสาขาให้ผู้ดูแล self ต้องเรียกภายใน transaction เดียวกับการใส่คนใหม่
// (self = 0 คือบัญชีที่กำลังจะสร้าง)
//
// สาขาว่าง หรือ self ดูแลอยู่แล้ว → ไม่ต้องทำอะไร
// มีคนอื่นดูแล และไม่ได้ยืนยันแทนที่ → 422 บอกชื่อคนนั้น
// ยืนยันแทนที่ → ปลดคนนั้นออกจากสาขาและเพิกถอน refresh token ให้ session หมดทันที
func (s *Service) claimBranch(ctx context.Context, identity middleware.Identity,
	branchID types.BranchID, self types.UserID, replace bool, ip string) error {
	current, err := s.repo.LockBranchAdmin(ctx, branchID)
	if errors.Is(err, database.ErrNotFound) {
		return nil
	}
	if err != nil {
		return err
	}
	if current.ID == self {
		return nil
	}
	if !replace {
		return branchTaken(current)
	}

	if err := s.repo.UnassignBranch(ctx, current.ID); err != nil {
		return err
	}
	if err := s.repo.RevokeAllRefreshTokens(ctx, current.ID); err != nil {
		return err
	}
	// email/name บอกว่าใครถูกปลด หน้าประวัติไม่ต้องแปลงรหัสผู้ใช้เอง (เหมือน admin.delete)
	s.record(ctx, identity, "admin.unassign", "user", current.ID.String(), map[string]any{
		"email": current.Email, "name": current.FullName(),
		"from_branch_id": branchID.String(), "reason": "replaced",
	}, ip)
	return nil
}

// branchString ใช้เขียน activity log — ไม่มีสาขาเก็บเป็นค่าว่าง
func branchString(id *types.BranchID) string {
	if id == nil {
		return ""
	}
	return id.String()
}

type UpdateAdminInput struct {
	// NamePrefix ไม่ส่ง = คงค่าเดิม (ข้อยกเว้นเดียวของ "แก้ผู้ดูแลเป็นการแทนที่ทั้งชุด" ใน AC-18)
	NamePrefix *string `json:"name_prefix"`
	FirstName  string  `json:"first_name"`
	LastName   string  `json:"last_name"`
	Phone      string  `json:"phone"`
	// BranchID คือสาขาที่รับผิดชอบ · เป้าหมาย admin ไม่ส่งหรือ null = ปลดออกจากสาขา (AC-53)
	BranchID *types.BranchID `json:"branch_id"`
	IsActive *bool           `json:"is_active"`
	Password string          `json:"password"` // เว้นว่างไว้ถ้าไม่ต้องการเปลี่ยน
	// ReplaceCurrentAdmin = ยืนยันให้ปลดผู้ดูแลที่ดูแลสาขาปลายทางอยู่ออกก่อน (AC-53)
	ReplaceCurrentAdmin bool `json:"replace_current_admin"`
}

func (s *Service) UpdateAdmin(ctx context.Context, identity middleware.Identity, adminID types.UserID, in UpdateAdminInput, ip string) (*User, error) {
	target, err := s.repo.GetByID(ctx, adminID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if target.Role == types.RoleMember {
		return nil, httpx.ErrNotFound
	}

	v := validate.New()
	prefix := optionalPrefix(v, in.NamePrefix)
	firstName := v.Required("first_name", in.FirstName)
	lastName := v.Required("last_name", in.LastName)
	phone := v.Phone("phone", in.Phone, false)
	if in.Password != "" {
		v.Password("password", in.Password)
	}
	if target.Role == types.RoleAdmin {
		// ไม่ส่งหรือ null = ปลดออกจากสาขา (AC-53) แต่ถ้าส่งมาต้องเป็นรหัสสาขาที่ใช้ได้
		v.Check(in.BranchID == nil || *in.BranchID != 0, "branch_id", "ไม่พบสาขาที่เลือก")
	} else {
		// หัวหน้าผู้ดูแลเห็นทุกสาขาอยู่แล้ว จึงผูกรายสาขาไม่ได้ (DB ก็ปฏิเสธอยู่ดี)
		v.Check(in.BranchID == nil, "branch_id", "หัวหน้าผู้ดูแลระบบผูกกับสาขาไม่ได้")
	}
	if err := v.Err(); err != nil {
		return nil, err
	}

	isActive := target.IsActive
	if in.IsActive != nil {
		isActive = *in.IsActive
	}
	// กันไม่ให้ superadmin ปิดบัญชีตัวเองจนล็อกตัวเองออกจากระบบ
	if !isActive && target.ID == identity.UserID {
		return nil, httpx.BadRequest("ไม่สามารถระงับบัญชีของตนเองได้")
	}

	unassign := target.Role == types.RoleAdmin && in.BranchID == nil
	var updated *User
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		if target.Role == types.RoleAdmin && in.BranchID != nil {
			if err := s.claimBranch(ctx, identity, *in.BranchID, adminID, in.ReplaceCurrentAdmin, ip); err != nil {
				return err
			}
		}
		var err error
		updated, err = s.repo.UpdateStaff(ctx, adminID, UpdateStaffParams{
			NamePrefix: prefix, FirstName: firstName, LastName: lastName, Phone: phone,
			BranchID: in.BranchID, IsActive: isActive,
		})
		if err != nil {
			return err
		}
		// ไม่มีสาขาแล้วใช้งานไม่ได้ session ที่ค้างอยู่จึงต้องหมดไปด้วย
		if unassign {
			return s.repo.RevokeAllRefreshTokens(ctx, adminID)
		}
		return nil
	})
	if err != nil {
		if database.IsUniqueViolation(err) {
			return nil, errBranchTaken
		}
		return nil, access.MapErr(err)
	}

	if in.Password != "" {
		hash, err := s.security.HashPassword(in.Password)
		if err != nil {
			return nil, httpx.ErrInternal.Wrap(err)
		}
		// คนอื่นตั้งรหัสให้ จึงต้องบังคับให้เจ้าตัวเปลี่ยนเองเมื่อเข้าใช้งานครั้งถัดไป
		if err := s.repo.UpdatePassword(ctx, adminID, hash, true); err != nil {
			return nil, access.MapErr(err)
		}
		// รหัสผ่านเปลี่ยนแล้ว session เดิมของบัญชีนั้นต้องใช้ไม่ได้
		_ = s.repo.RevokeAllRefreshTokens(ctx, adminID)
	}

	// password_reset บอกแค่ว่ามีการตั้งรหัสใหม่ ห้ามเก็บตัวรหัส (AC-13)
	s.record(ctx, identity, "admin.update", "user", adminID.String(), map[string]any{
		"email":          target.Email,
		"is_active":      isActive,
		"from_branch_id": branchString(target.BranchID),
		"to_branch_id":   branchString(updated.BranchID),
		"password_reset": in.Password != "",
		"changes":        audit.Changes(staffFields(target), staffFields(updated)),
	}, ip)
	return updated, nil
}

// staffFields คือฟิลด์ของบัญชีผู้ดูแลที่หัวหน้าผู้ดูแลแก้ได้ ใช้ทำ detail.changes
func staffFields(u *User) map[string]any {
	return map[string]any{
		"name_prefix": string(u.NamePrefix),
		"first_name":  u.FirstName, "last_name": u.LastName, "phone": u.Phone,
		"branch_id": branchString(u.BranchID), "is_active": u.IsActive,
	}
}

func (s *Service) DeleteAdmin(ctx context.Context, identity middleware.Identity, adminID types.UserID, ip string) error {
	if adminID == identity.UserID {
		return httpx.BadRequest("ไม่สามารถลบบัญชีของตนเองได้")
	}
	// อ่านไว้ก่อนลบ log จะได้บอกว่าลบใคร ไม่ใช่แค่รหัสผู้ใช้
	target, err := s.repo.GetByID(ctx, adminID)
	if err != nil {
		return access.MapErr(err)
	}
	if err := s.repo.DeleteAdmin(ctx, adminID); err != nil {
		return access.MapErr(err)
	}
	_ = s.repo.RevokeAllRefreshTokens(ctx, adminID)

	s.record(ctx, identity, "admin.delete", "user", adminID.String(), map[string]any{
		"email": target.Email, "name": target.FullName(), "branch_id": branchString(target.BranchID),
	}, ip)
	return nil
}

// ---------------------------------------------------------------- helpers

func (s *Service) record(ctx context.Context, identity middleware.Identity, action, entityType, entityID string, detail map[string]any, ip string) {
	actorID := identity.UserID
	s.audit.Record(ctx, audit.Entry{
		ActorID: &actorID, ActorRole: identity.Role, ActorName: identity.Name,
		// การกระทำในโมดูลนี้เป็นเรื่องของบัญชีผู้ใช้ ไม่ได้เจาะจงสาขา
		// จึงผูกกับสาขาของผู้กระทำเท่าที่ระบุได้ (ดู Identity.AuditBranch)
		BranchID: identity.BranchID, Action: action,
		EntityType: entityType, EntityID: entityID, Detail: detail, IPAddress: ip,
	})
}

func identityOf(u *User) middleware.Identity {
	return middleware.Identity{
		UserID: u.ID, Role: u.Role, Name: u.FullName(), BranchID: u.BranchID,
	}
}
