// เทสรายละเอียดของ activity log ฝั่งบัญชีและผู้ดูแล (AC-13)
//
// checklist เทียบกับตาราง key ใน backend/docs/05-reporting/002-activity-log/spec.md
//
//	auth.register / auth.login   email                                  -> TestAccountActivityDetail/register, login
//	auth.oauth_*                 provider email                         -> TestAccountActivityDetail/oauth
//	user.update_profile          changes เฉพาะฟิลด์ที่เปลี่ยน              -> TestAccountActivityDetail/update_profile
//	user.change_password         first_set ห้ามมีรหัสผ่านใน detail       -> TestAccountActivityDetail/change_password
//	admin.create                 email name branch_id                   -> TestStaffActivityDetail/create
//	admin.update                 email password_reset changes            -> TestStaffActivityDetail/update
//	admin.delete                 email name branch_id                   -> TestStaffActivityDetail/delete
//	admin.unassign               email name from_branch_id reason       -> TestUnassignActivityDetail
package account_test

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"backend/internal/modules/account"
	"backend/internal/testsupport"
)

// assertNoSecret ยืนยันว่า detail ไม่มีรหัสผ่านหรือ hash ติดไป
func assertNoSecret(t *testing.T, action string, detail map[string]any, secrets ...string) {
	t.Helper()
	raw, _ := json.Marshal(detail)
	for _, s := range append(secrets, "password_hash", "$2a$") {
		if strings.Contains(string(raw), s) {
			t.Errorf("%s: detail ห้ามมี %q แต่ได้ %s", action, s, raw)
		}
	}
}

func TestAccountActivityDetail(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	const password = "Register!2026"

	var user *account.User
	t.Run("register", func(t *testing.T) {
		tokens, err := e.svc.Register(ctx, account.RegisterInput{
			Email: "new.member@wisetsuk.test", Password: password, NamePrefix: "miss",
			FirstName: "สมาชิก", LastName: "ใหม่", Phone: "0812345678",
		}, "127.0.0.1")
		if err != nil {
			t.Fatalf("Register คืน error: %v", err)
		}
		user = tokens.User
		a := testsupport.LastActivity(t, e.pool, "auth.register")
		if a.Detail["email"] != "new.member@wisetsuk.test" {
			t.Errorf("auth.register ต้องเก็บ email แต่ได้ %v", a.Detail)
		}
		assertNoSecret(t, "auth.register", a.Detail, password)
	})

	t.Run("login", func(t *testing.T) {
		loginRefresh(t, e, "new.member@wisetsuk.test", password)
		a := testsupport.LastActivity(t, e.pool, "auth.login")
		if a.Detail["email"] != "new.member@wisetsuk.test" {
			t.Errorf("auth.login ต้องเก็บ email แต่ได้ %v", a.Detail)
		}
		assertNoSecret(t, "auth.login", a.Detail, password)
	})

	t.Run("oauth", func(t *testing.T) {
		login(t, e, googleProfile("g-detail", "oauth.detail@wisetsuk.test", "โอ", "ออท"))
		a := testsupport.LastActivity(t, e.pool, "auth.oauth_register")
		testsupport.RequireDetail(t, "auth.oauth_register", a.Detail, "provider", "email")
	})

	t.Run("update_profile", func(t *testing.T) {
		if _, err := e.svc.UpdateProfile(ctx, identityFor(user), account.UpdateProfileInput{
			FirstName: "สมาชิก", LastName: "เปลี่ยนนามสกุล", Phone: "0812345678",
		}, "127.0.0.1"); err != nil {
			t.Fatalf("UpdateProfile คืน error: %v", err)
		}
		a := testsupport.LastActivity(t, e.pool, "user.update_profile")
		if from, to, ok := testsupport.Change(a.Detail, "last_name"); !ok || from != "ใหม่" || to != "เปลี่ยนนามสกุล" {
			t.Errorf("changes.last_name = %v → %v (ok=%v) ต้องการ ใหม่ → เปลี่ยนนามสกุล", from, to, ok)
		}
		for _, same := range []string{"first_name", "phone"} {
			if _, _, ok := testsupport.Change(a.Detail, same); ok {
				t.Errorf("ฟิลด์ %s ไม่ได้เปลี่ยน ต้องไม่อยู่ใน changes", same)
			}
		}
	})

	t.Run("change_password", func(t *testing.T) {
		const next = "Changed!2026x"
		if err := e.svc.ChangePassword(ctx, identityFor(user), account.ChangePasswordInput{
			CurrentPassword: password, NewPassword: next, ConfirmPassword: next,
		}, "127.0.0.1"); err != nil {
			t.Fatalf("ChangePassword คืน error: %v", err)
		}
		a := testsupport.LastActivity(t, e.pool, "user.change_password")
		if a.Detail["first_set"] != false {
			t.Errorf("first_set ต้องเป็น false สำหรับบัญชีที่มีรหัสอยู่แล้ว แต่ได้ %v", a.Detail)
		}
		assertNoSecret(t, "user.change_password", a.Detail, password, next)
	})
}

func TestStaffActivityDetail(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	free := newBranch(t, e, "branch-detail", "สาขารายละเอียด")

	staff := createStaff(t, e, "detail.staff@wisetsuk.test", free)
	t.Run("create", func(t *testing.T) {
		a := testsupport.LastActivity(t, e.pool, "admin.create")
		testsupport.RequireDetail(t, "admin.create", a.Detail, "email", "name", "branch_id")
	})

	t.Run("update", func(t *testing.T) {
		const reset = "Reset!2026abc"
		if _, err := e.svc.UpdateAdmin(ctx, superIdentity(e), staff.ID, account.UpdateAdminInput{
			FirstName: "ทดสอบ", LastName: "ผู้ดูแล", Phone: "0899999999",
			BranchID: &free, Password: reset,
		}, "127.0.0.1"); err != nil {
			t.Fatalf("UpdateAdmin คืน error: %v", err)
		}
		a := testsupport.LastActivity(t, e.pool, "admin.update")
		testsupport.RequireDetail(t, "admin.update", a.Detail, "email", "password_reset")
		if a.Detail["password_reset"] != true {
			t.Errorf("password_reset ต้องเป็น true แต่ได้ %v", a.Detail["password_reset"])
		}
		if from, to, ok := testsupport.Change(a.Detail, "phone"); !ok || from != "0891112222" || to != "0899999999" {
			t.Errorf("changes.phone = %v → %v (ok=%v)", from, to, ok)
		}
		if _, _, ok := testsupport.Change(a.Detail, "first_name"); ok {
			t.Error("ชื่อไม่ได้เปลี่ยน ต้องไม่อยู่ใน changes")
		}
		assertNoSecret(t, "admin.update", a.Detail, reset)
	})

	t.Run("delete", func(t *testing.T) {
		if err := e.svc.DeleteAdmin(ctx, superIdentity(e), staff.ID, "127.0.0.1"); err != nil {
			t.Fatalf("DeleteAdmin คืน error: %v", err)
		}
		a := testsupport.LastActivity(t, e.pool, "admin.delete")
		testsupport.RequireDetail(t, "admin.delete", a.Detail, "email", "name", "branch_id")
		if a.Detail["email"] != "detail.staff@wisetsuk.test" {
			t.Errorf("admin.delete ต้องเก็บอีเมลของคนที่ถูกลบ แต่ได้ %v", a.Detail)
		}
	})
}

// ผู้ดูแลเดิมที่ถูกปลดเพราะมีคนมาแทน — หน้าประวัติต้องบอกได้ว่าใครถูกปลด ไม่ใช่แค่รหัสผู้ใช้
func TestUnassignActivityDetail(t *testing.T) {
	e := newEnv(t)

	if _, err := e.svc.CreateAdmin(context.Background(), superIdentity(e), account.CreateAdminInput{
		Email: "replacer@wisetsuk.test", NamePrefix: "mr", FirstName: "ทดสอบ", LastName: "คนแทน",
		BranchID: e.fixture.BranchAID, ReplaceCurrentAdmin: true,
	}, "127.0.0.1"); err != nil {
		t.Fatalf("CreateAdmin คืน error: %v", err)
	}

	a := testsupport.LastActivity(t, e.pool, "admin.unassign")
	testsupport.RequireDetail(t, "admin.unassign", a.Detail, "email", "name", "from_branch_id", "reason")
	if a.Detail["email"] != "admin.a@wisetsuk.test" {
		t.Errorf("email = %v ต้องเป็นอีเมลของผู้ดูแลเดิม admin.a@wisetsuk.test", a.Detail["email"])
	}
	// fixture ตั้งชื่อ admin.a เป็น "ทดสอบ admin"
	if a.Detail["name"] != "ทดสอบ admin" {
		t.Errorf("name = %v ต้องเป็นชื่อของผู้ดูแลเดิม \"ทดสอบ admin\"", a.Detail["name"])
	}
}
