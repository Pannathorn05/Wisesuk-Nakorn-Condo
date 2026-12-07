// เทสการบันทึกล็อกอินผิดและออกจากระบบ (AC-13 แก้ 2026-10-22)
//
// checklist เทียบกับ backend/docs/05-reporting/002-activity-log/spec.md
//
//	อีเมลไม่มีในระบบ -> login_failed unknown_email ไม่มีผู้กระทำ/บทบาท         -> TestLoginFailedIsAudited/unknown_email
//	รหัสผิด -> wrong_password ผู้กระทำคือเจ้าของบัญชี สาขาของบัญชี              -> TestLoginFailedIsAudited/wrong_password
//	บัญชี OAuth ไม่มีรหัส -> no_password                                    -> TestLoginFailedIsAudited/no_password
//	บัญชีถูกระงับ -> account_disabled                                        -> TestLoginFailedIsAudited/account_disabled
//	ถูกจำกัดจำนวนครั้ง -> rate_limited                                       -> TestLoginFailedIsAudited/rate_limited
//	ไม่มีรหัสผ่านที่พิมพ์ผิดหลุดลง detail                                     -> ทุก subtest
//	logout ด้วย token ที่ใช้ได้ -> auth.logout ผู้กระทำคือเจ้าของ token          -> TestLogoutIsAudited
//	logout ด้วย token ว่าง/ใช้ไม่ได้/ซ้ำ -> ไม่มีบันทึก                         -> TestLogoutIsAudited
package account_test

import (
	"context"
	"testing"

	"backend/internal/modules/account"
	"backend/internal/testsupport"
)

func TestLoginFailedIsAudited(t *testing.T) {
	ctx := context.Background()

	attempt := func(t *testing.T, e env, email, password, ip string) testsupport.Activity {
		t.Helper()
		if _, err := e.svc.Login(ctx, account.LoginInput{Email: email, Password: password}, ip); err == nil {
			t.Fatal("ล็อกอินนี้ต้องไม่สำเร็จ")
		}
		a := testsupport.LastActivity(t, e.pool, "auth.login_failed")
		if a.Detail["email"] != email {
			t.Errorf("email = %v ต้องการ %s", a.Detail["email"], email)
		}
		assertNoSecret(t, "auth.login_failed", a.Detail, password)
		return a
	}

	t.Run("unknown_email", func(t *testing.T) {
		e := newEnv(t)
		a := attempt(t, e, "nobody@wisetsuk.test", "Guess!2026x", "10.0.0.1")
		if a.Detail["reason"] != "unknown_email" {
			t.Errorf("reason = %v ต้องการ unknown_email", a.Detail["reason"])
		}
		if a.ActorID != nil || a.ActorRole != nil {
			t.Errorf("อีเมลไม่มีในระบบ ต้องไม่มีผู้กระทำ แต่ได้ id=%v role=%v", a.ActorID, a.ActorRole)
		}
	})

	t.Run("wrong_password", func(t *testing.T) {
		e := newEnv(t)
		a := attempt(t, e, "admin.a@wisetsuk.test", "Wrong!2026x", "10.0.0.2")
		if a.Detail["reason"] != "wrong_password" {
			t.Errorf("reason = %v ต้องการ wrong_password", a.Detail["reason"])
		}
		if a.ActorID == nil || *a.ActorID != e.fixture.AdminAID {
			t.Errorf("ผู้กระทำต้องเป็นเจ้าของบัญชี admin.a แต่ได้ %v", a.ActorID)
		}
		if a.BranchID == nil || *a.BranchID != e.fixture.BranchAID {
			t.Errorf("สาขาของบันทึกต้องเป็นสาขา A ของบัญชีนั้น แต่ได้ %v", a.BranchID)
		}
	})

	t.Run("no_password", func(t *testing.T) {
		e := newEnv(t)
		login(t, e, googleProfile("g-nopass", "nopass@wisetsuk.test", "ไม่มี", "รหัส"))
		a := attempt(t, e, "nopass@wisetsuk.test", "Anything!2026", "10.0.0.3")
		if a.Detail["reason"] != "no_password" {
			t.Errorf("reason = %v ต้องการ no_password", a.Detail["reason"])
		}
	})

	t.Run("account_disabled", func(t *testing.T) {
		e := newEnv(t)
		if _, err := e.pool.Exec(ctx, `UPDATE users SET is_active = FALSE WHERE id = $1`, e.fixture.MemberID); err != nil {
			t.Fatalf("ระงับบัญชีไม่สำเร็จ: %v", err)
		}
		a := attempt(t, e, "member@wisetsuk.test", testsupport.TestPassword, "10.0.0.4")
		if a.Detail["reason"] != "account_disabled" {
			t.Errorf("reason = %v ต้องการ account_disabled", a.Detail["reason"])
		}
	})

	t.Run("rate_limited", func(t *testing.T) {
		e := newEnv(t)
		for range 5 {
			_, _ = e.svc.Login(ctx, account.LoginInput{Email: "member@wisetsuk.test", Password: "Wrong!2026x"}, "10.0.0.5")
		}
		a := attempt(t, e, "member@wisetsuk.test", testsupport.TestPassword, "10.0.0.5")
		if a.Detail["reason"] != "rate_limited" {
			t.Errorf("reason = %v ต้องการ rate_limited", a.Detail["reason"])
		}
	})
}

func TestLogoutIsAudited(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	refresh := loginRefresh(t, e, "member@wisetsuk.test", testsupport.TestPassword)

	for _, bad := range []string{"", "not-a-real-token"} {
		if err := e.svc.Logout(ctx, bad, "127.0.0.1"); err != nil {
			t.Fatalf("Logout(%q) คืน error: %v", bad, err)
		}
	}
	if n := testsupport.CountActivity(t, e.pool, "auth.logout"); n != 0 {
		t.Fatalf("token ว่างหรือใช้ไม่ได้ต้องไม่มีบันทึก แต่ได้ %d", n)
	}

	if err := e.svc.Logout(ctx, refresh, "127.0.0.1"); err != nil {
		t.Fatalf("Logout คืน error: %v", err)
	}
	a := testsupport.LastActivity(t, e.pool, "auth.logout")
	if a.ActorID == nil || *a.ActorID != e.fixture.MemberID {
		t.Errorf("ผู้กระทำต้องเป็นเจ้าของ token แต่ได้ %v", a.ActorID)
	}

	// ออกซ้ำด้วย token เดิมที่ถูกเพิกถอนแล้ว
	if err := e.svc.Logout(ctx, refresh, "127.0.0.1"); err != nil {
		t.Fatalf("Logout ซ้ำคืน error: %v", err)
	}
	if n := testsupport.CountActivity(t, e.pool, "auth.logout"); n != 1 {
		t.Errorf("ออกซ้ำต้องไม่มีบันทึกเพิ่ม แต่มีทั้งหมด %d", n)
	}
}
