// เทสสถานะ "ยังไม่ได้กำหนดสาขา" และการแทนที่ผู้ดูแลเดิม (AC-53)
//
// checklist เทียบกับ backend/docs/01-user/004-staff-management/spec.md AC-53
//
//	ไม่ส่ง branch_id -> ปลดสาขา ยังอยู่ในรายชื่อ refresh token ใช้ไม่ได้  -> TestUpdateStaffUnassignsBranchWhenOmitted
//	ส่ง branch_id: null ผ่าน HTTP -> ปลดสาขา token เดิมได้ 401           -> TestUnassignedAdminTokenRejectedImmediately
//	ไม่มีสาขาล็อกอิน -> 403 account_disabled                              -> TestUnassignedAdminCannotLogin
//	ไม่มีสาขาหมุน refresh token -> 401                                     -> TestUnassignedAdminCannotRefresh
//	ชนสาขาโดยไม่ส่งธง -> 422 บอกชื่อคนที่ดูแลอยู่                          -> TestOccupiedBranchErrorNamesCurrentAdmin
//	สร้างพร้อมธง -> คนเดิมถูกปลด คนใหม่ได้สาขา                             -> TestCreateStaffReplaceCurrentAdmin
//	ย้ายพร้อมธง -> คนเดิมถูกปลด คนนี้ได้สาขา + activity log                -> TestUpdateStaffReplaceCurrentAdmin
//	ธงกับสาขาว่าง / สาขาตัวเอง -> เหมือนไม่ส่ง                             -> TestReplaceCurrentAdminWithoutOccupant
//	DB ยอมรับ admin ไม่มีสาขา แต่ห้ามบทบาทอื่นมีสาขา                       -> TestDatabaseAllowsAdminWithoutBranch, TestDatabaseRejectsBranchForNonAdmin
package account_test

import (
	"context"
	"net/http"
	"strings"
	"testing"

	"backend/internal/httpx"
	"backend/internal/modules/account"
	"backend/internal/shared/types"
	"backend/internal/testsupport"
)

// loginRefresh ล็อกอินด้วยรหัสของ fixture แล้วคืน refresh token ไว้เช็คว่าถูกเพิกถอนหรือไม่
func loginRefresh(t *testing.T, e env, email, password string) string {
	t.Helper()
	tokens, err := e.svc.Login(context.Background(), account.LoginInput{
		Email: email, Password: password,
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("ล็อกอิน %s ไม่สำเร็จ: %v", email, err)
	}
	return tokens.RefreshToken
}

func assertRefreshRejected(t *testing.T, e env, refreshToken string) {
	t.Helper()
	if _, err := e.svc.Refresh(context.Background(), refreshToken); err == nil {
		t.Error("refresh token ของผู้ดูแลที่ไม่มีสาขาต้องใช้ไม่ได้")
	}
}

func branchOf(t *testing.T, e env, id types.UserID) *types.BranchID {
	t.Helper()
	u, err := e.repo.GetByID(context.Background(), id)
	if err != nil {
		t.Fatalf("อ่านผู้ใช้ %s ไม่สำเร็จ: %v", id, err)
	}
	return u.BranchID
}

func TestUpdateStaffUnassignsBranchWhenOmitted(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	refresh := loginRefresh(t, e, "admin.a@wisetsuk.test", testsupport.TestPassword)

	updated, err := e.svc.UpdateAdmin(ctx, superIdentity(e), e.fixture.AdminAID, account.UpdateAdminInput{
		FirstName: "ทดสอบ",
		LastName:  "พักงาน",
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("UpdateAdmin คืน error: %v", err)
	}
	if updated.BranchID != nil {
		t.Errorf("ไม่ส่ง branch_id ต้องปลดสาขา แต่ยังได้ %v", *updated.BranchID)
	}

	// ยังต้องอยู่ในรายชื่อ รอมอบหมายสาขาใหม่
	staff, err := e.svc.ListStaff(ctx)
	if err != nil {
		t.Fatalf("ListStaff คืน error: %v", err)
	}
	found := false
	for _, s := range staff {
		if s.ID == e.fixture.AdminAID {
			found = true
			if s.BranchID != nil {
				t.Errorf("ในรายชื่อต้องไม่มีสาขา แต่ได้ %v", *s.BranchID)
			}
		}
	}
	if !found {
		t.Error("ผู้ดูแลที่ไม่มีสาขาต้องยังอยู่ใน ListStaff")
	}

	assertRefreshRejected(t, e, refresh)
}

// ยิงผ่าน HTTP เพื่อยืนยันว่า "branch_id": null แปลงเป็นการปลดสาขาจริง
// และ middleware ไม่ยอมให้ access token ใบเดิมใช้งานต่อ
func TestUnassignedAdminTokenRejectedImmediately(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	super := testsupport.AccessToken(t, app.Pool, app.Fixture.SuperAdminID)
	adminA := testsupport.AccessToken(t, app.Pool, app.Fixture.AdminAID)

	body := `{"first_name":"ผู้ดูแล","last_name":"สาขาเอ","phone":"","branch_id":null}`
	expectStatus(t, call(t, app, http.MethodPut,
		"/api/v1/superadmin/staff/"+app.Fixture.AdminAID.String(), super, body), http.StatusOK)

	expectStatus(t, call(t, app, http.MethodGet, "/api/v1/admin/bookings", adminA, ""), http.StatusUnauthorized)
	expectStatus(t, call(t, app, http.MethodGet, "/api/v1/me", adminA, ""), http.StatusUnauthorized)
}

func TestUnassignedAdminCannotLogin(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()

	if _, err := e.svc.UpdateAdmin(ctx, superIdentity(e), e.fixture.AdminAID, account.UpdateAdminInput{
		FirstName: "ทดสอบ", LastName: "พักงาน",
	}, "127.0.0.1"); err != nil {
		t.Fatalf("UpdateAdmin คืน error: %v", err)
	}

	_, err := e.svc.Login(ctx, account.LoginInput{
		Email: "admin.a@wisetsuk.test", Password: testsupport.TestPassword,
	}, "127.0.0.1")
	apiErr, ok := err.(*httpx.APIError)
	if !ok {
		t.Fatalf("ต้องได้ APIError แต่ได้ %T: %v", err, err)
	}
	if apiErr.Status != http.StatusForbidden || apiErr.Code != httpx.CodeAccountDisabled {
		t.Errorf("ได้ %d %s ต้องการ 403 account_disabled", apiErr.Status, apiErr.Code)
	}
	if !strings.Contains(apiErr.Message, "ยังไม่ได้กำหนดสาขา") {
		t.Errorf("ข้อความต้องบอกว่ายังไม่ได้กำหนดสาขา แต่ได้ %q", apiErr.Message)
	}
}

// refresh token ที่ออกก่อนสาขาหายไป (เช่นแก้ที่ DB ตรง ๆ) ต้องหมุนต่อไม่ได้
// ไม่พึ่งแค่การเพิกถอนตอนปลดสาขาอย่างเดียว
func TestUnassignedAdminCannotRefresh(t *testing.T) {
	e := newEnv(t)
	refresh := loginRefresh(t, e, "admin.a@wisetsuk.test", testsupport.TestPassword)

	if _, err := e.pool.Exec(context.Background(),
		`UPDATE users SET branch_id = NULL WHERE id = $1`, e.fixture.AdminAID); err != nil {
		t.Fatalf("ปลดสาขาที่ DB ไม่สำเร็จ: %v", err)
	}

	assertRefreshRejected(t, e, refresh)
}

func TestOccupiedBranchErrorNamesCurrentAdmin(t *testing.T) {
	e := newEnv(t)

	_, err := e.svc.CreateAdmin(context.Background(), superIdentity(e), account.CreateAdminInput{
		Email: "second@wisetsuk.test", NamePrefix: "mr", FirstName: "ทดสอบ", LastName: "คนที่สอง",
		BranchID: e.fixture.BranchAID,
	}, "127.0.0.1")

	assertFieldError(t, err, "branch_id")
	// fixture ตั้งชื่อ admin.a เป็น "ทดสอบ admin"
	if msg := err.(*httpx.APIError).Fields["branch_id"]; !strings.Contains(msg, "ทดสอบ admin") {
		t.Errorf("ข้อความต้องบอกชื่อผู้ดูแลที่ดูแลอยู่ แต่ได้ %q", msg)
	}
}

func TestCreateStaffReplaceCurrentAdmin(t *testing.T) {
	e := newEnv(t)
	refreshA := loginRefresh(t, e, "admin.a@wisetsuk.test", testsupport.TestPassword)

	user, err := e.svc.CreateAdmin(context.Background(), superIdentity(e), account.CreateAdminInput{
		Email: "replacement@wisetsuk.test", NamePrefix: "mr", FirstName: "ทดสอบ", LastName: "คนแทน",
		BranchID: e.fixture.BranchAID, ReplaceCurrentAdmin: true,
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("CreateAdmin คืน error: %v", err)
	}

	if user.BranchID == nil || *user.BranchID != e.fixture.BranchAID {
		t.Errorf("คนใหม่ต้องได้สาขา A แต่ได้ %v", user.BranchID)
	}
	if b := branchOf(t, e, e.fixture.AdminAID); b != nil {
		t.Errorf("ผู้ดูแลเดิมต้องถูกปลดสาขา แต่ยังอยู่ที่ %v", *b)
	}
	assertRefreshRejected(t, e, refreshA)
}

func TestUpdateStaffReplaceCurrentAdmin(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	f := e.fixture

	// ย้าย admin.b ไปสาขา A ที่ admin.a ดูแลอยู่
	updated, err := e.svc.UpdateAdmin(ctx, superIdentity(e), f.AdminBID, account.UpdateAdminInput{
		FirstName: "ทดสอบ", LastName: "admin",
		BranchID: &f.BranchAID, ReplaceCurrentAdmin: true,
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("UpdateAdmin คืน error: %v", err)
	}

	if updated.BranchID == nil || *updated.BranchID != f.BranchAID {
		t.Errorf("admin.b ต้องย้ายไปสาขา A แต่ได้ %v", updated.BranchID)
	}
	if b := branchOf(t, e, f.AdminAID); b != nil {
		t.Errorf("admin.a ต้องถูกปลดสาขา แต่ยังอยู่ที่ %v", *b)
	}

	// admin.update ต้องบันทึกสาขาเดิมและสาขาใหม่
	var from, to string
	if err := e.pool.QueryRow(ctx, `
		SELECT detail->>'from_branch_id', detail->>'to_branch_id' FROM activity_logs
		WHERE action = 'admin.update' AND entity_id = $1`, f.AdminBID.String()).Scan(&from, &to); err != nil {
		t.Fatalf("หา activity log admin.update ไม่เจอ: %v", err)
	}
	if from != f.BranchBID.String() || to != f.BranchAID.String() {
		t.Errorf("log ย้ายสาขา from=%q to=%q ต้องการ %s -> %s", from, to, f.BranchBID, f.BranchAID)
	}

	// และต้องมีรายการแยกของคนที่ถูกปลด
	var unassignedFrom string
	if err := e.pool.QueryRow(ctx, `
		SELECT detail->>'from_branch_id' FROM activity_logs
		WHERE action = 'admin.unassign' AND entity_id = $1`, f.AdminAID.String()).Scan(&unassignedFrom); err != nil {
		t.Fatalf("หา activity log admin.unassign ไม่เจอ: %v", err)
	}
	if unassignedFrom != f.BranchAID.String() {
		t.Errorf("log ปลดสาขา from=%q ต้องการ %s", unassignedFrom, f.BranchAID)
	}
}

func TestReplaceCurrentAdminWithoutOccupant(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	f := e.fixture

	// สาขาของตัวเอง: ต้องไม่ปลดตัวเองออก
	same, err := e.svc.UpdateAdmin(ctx, superIdentity(e), f.AdminAID, account.UpdateAdminInput{
		FirstName: "ทดสอบ", LastName: "admin",
		BranchID: &f.BranchAID, ReplaceCurrentAdmin: true,
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("ส่งธงกับสาขาตัวเองต้องสำเร็จ: %v", err)
	}
	if same.BranchID == nil || *same.BranchID != f.BranchAID {
		t.Errorf("ส่งธงกับสาขาตัวเองต้องอยู่สาขาเดิม แต่ได้ %v", same.BranchID)
	}

	// สาขาว่าง: ย้ายได้ตามปกติ
	free := newBranch(t, e, "branch-free-flag", "สาขาว่างทดสอบธง")
	moved, err := e.svc.UpdateAdmin(ctx, superIdentity(e), f.AdminAID, account.UpdateAdminInput{
		FirstName: "ทดสอบ", LastName: "admin",
		BranchID: &free, ReplaceCurrentAdmin: true,
	}, "127.0.0.1")
	if err != nil {
		t.Fatalf("ส่งธงกับสาขาว่างต้องสำเร็จ: %v", err)
	}
	if moved.BranchID == nil || *moved.BranchID != free {
		t.Errorf("ต้องย้ายไปสาขาว่าง แต่ได้ %v", moved.BranchID)
	}
	if b := branchOf(t, e, f.AdminBID); b == nil || *b != f.BranchBID {
		t.Errorf("ผู้ดูแลสาขาอื่นต้องไม่ถูกแตะ แต่ได้ %v", b)
	}
}

// ---------------------------------------------------------------- ชั้นฐานข้อมูล

func TestDatabaseAllowsAdminWithoutBranch(t *testing.T) {
	e := newEnv(t)

	_, err := e.pool.Exec(context.Background(), `
		INSERT INTO users (email, password_hash, first_name, last_name, phone, role, branch_id)
		VALUES ('standby@wisetsuk.test', '$2a$04$abcdefghijklmnopqrstuv', 'ทดสอบ', 'สำรอง', '0800000000', 'admin', NULL)`)
	if err != nil {
		t.Fatalf("ฐานข้อมูลต้องยอมรับ admin ที่ยังไม่มีสาขา: %v", err)
	}
}

func TestDatabaseRejectsBranchForNonAdmin(t *testing.T) {
	for _, role := range []string{"member", "superadmin"} {
		t.Run(role, func(t *testing.T) {
			e := newEnv(t)
			if role == "superadmin" {
				// ทั้งระบบมี super admin ได้คนเดียว ต้องเอาคนเดิมออกก่อน ไม่งั้นจะไปชน unique index แทน
				if _, err := e.pool.Exec(context.Background(),
					`UPDATE users SET role = 'member' WHERE id = $1`, e.fixture.SuperAdminID); err != nil {
					t.Fatalf("เตรียมข้อมูลไม่สำเร็จ: %v", err)
				}
			}

			_, err := e.pool.Exec(context.Background(), `
				INSERT INTO users (email, password_hash, first_name, last_name, phone, role, branch_id)
				VALUES ('withbranch@wisetsuk.test', '$2a$04$abcdefghijklmnopqrstuv', 'ทดสอบ', 'มีสาขา', '0800000000', $1, $2)`,
				role, e.fixture.BranchAID)

			if err == nil {
				t.Fatal("ฐานข้อมูลต้องปฏิเสธ " + role + " ที่มีสาขา")
			}
			if !strings.Contains(err.Error(), "users_branch_only_for_admin") {
				t.Errorf("ต้องชน CHECK users_branch_only_for_admin แต่ได้: %v", err)
			}
		})
	}
}
