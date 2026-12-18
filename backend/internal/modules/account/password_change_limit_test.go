// เทสเพดานการกรอกรหัสผ่านเดิมผิดที่ POST /me/password (AC-29 เพิ่ม 2026-12-15) ยิงผ่าน router ตัวจริง
//
// คนที่ได้ access token ไปต้องไล่เดารหัสเดิมไม่ได้เรื่อย ๆ เพราะเดาถูกแล้วตั้งรหัสใหม่และเตะเจ้าของออกได้
//
// checklist เทียบกับ backend/docs/01-user/003-profile/spec.md AC-29
//
//	ผิด 5 ครั้ง -> ครั้งถัดไป 429 + Retry-After แม้รหัสเดิมถูก รหัสไม่ถูกเปลี่ยน   -> TestChangePasswordLimitAfterFiveWrong
//	ครบ 5 ครั้ง -> refresh token ทุกใบของบัญชีถูกเพิกถอน                       -> TestChangePasswordLimitRevokesSessions
//	นับต่อบัญชี เปลี่ยน IP ก็ไม่หลุด                                            -> TestChangePasswordLimitIgnoresIP
//	ยิงพร้อมกันได้เดาไม่เกิน 5 ครั้ง                                            -> TestChangePasswordLimitHoldsUnderConcurrency
//	บัญชีอื่นไม่โดนนับไปด้วย                                                  -> TestChangePasswordLimitPerAccount
//	สำเร็จแล้วตัวนับเริ่มใหม่                                                   -> TestChangePasswordSuccessResetsCounter
//	ความผิดเก่ากว่า 15 นาทีไม่นับ                                               -> TestChangePasswordOldFailuresExpire
//	ข้อมูลไม่ครบ/ผิดกติกา ไม่นับเป็นการเดารหัส                                 -> TestChangePasswordValidationNotCounted
//	บันทึก user.change_password_failed (wrong_password / rate_limited) ไม่มีรหัสใน detail -> TestChangePasswordFailedIsAudited
package account_test

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"

	"backend/internal/shared/types"
	"backend/internal/testsupport"
)

const (
	nextPassword  = "Wisetsuk!2027"
	wrongPassword = "Guess!2026x"
)

func postChangePassword(t *testing.T, app testsupport.App, token, remoteAddr, current, next string) *httptest.ResponseRecorder {
	t.Helper()
	body := fmt.Sprintf(`{"current_password":%q,"new_password":%q,"confirm_password":%q}`, current, next, next)
	req := httptest.NewRequest(http.MethodPost, "/api/v1/me/password", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	req.RemoteAddr = remoteAddr
	rec := httptest.NewRecorder()
	app.Handler.ServeHTTP(rec, req)
	return rec
}

// failChanges กรอกรหัสเดิมผิด n ครั้ง และยืนยันว่าทุกครั้งยังเป็น 422 (ยังไม่ถึงเพดาน)
func failChanges(t *testing.T, app testsupport.App, token string, n int) {
	t.Helper()
	for i := range n {
		rec := postChangePassword(t, app, token, ipA, wrongPassword, nextPassword)
		if rec.Code != http.StatusUnprocessableEntity {
			t.Fatalf("ครั้งที่ %d: status = %d ต้องการ 422 (body=%s)", i+1, rec.Code, rec.Body.String())
		}
	}
}

func activeRefreshTokens(t *testing.T, app testsupport.App, userID types.UserID) int {
	t.Helper()
	var n int
	if err := app.Pool.QueryRow(context.Background(),
		`SELECT count(*) FROM refresh_tokens WHERE user_id = $1 AND revoked_at IS NULL`, userID).Scan(&n); err != nil {
		t.Fatal(err)
	}
	return n
}

func TestChangePasswordLimitAfterFiveWrong(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	failChanges(t, app, token, 5)

	// ถูกจำกัดแล้ว รหัสเดิมถูกก็ยังต้อง 429 ไม่งั้นผู้เดารู้ทันทีว่าเดาถูก
	assertRateLimited(t, postChangePassword(t, app, token, ipA, testsupport.TestPassword, nextPassword))

	// รหัสผ่านต้องยังเป็นรหัสเดิม
	if rec := postLogin(t, app, ipB, memberEmail, testsupport.TestPassword); rec.Code != http.StatusOK {
		t.Fatalf("รหัสเดิมต้องยังใช้ล็อกอินได้: status = %d", rec.Code)
	}
}

func TestChangePasswordLimitRevokesSessions(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	// เจ้าของล็อกอินค้างไว้สองเครื่อง
	for _, ip := range []string{ipA, ipB} {
		if rec := postLogin(t, app, ip, memberEmail, testsupport.TestPassword); rec.Code != http.StatusOK {
			t.Fatalf("login: status = %d", rec.Code)
		}
	}
	if n := activeRefreshTokens(t, app, app.Fixture.MemberID); n == 0 {
		t.Fatal("ต้องมี refresh token ที่ใช้ได้ก่อนเริ่มเทส")
	}

	failChanges(t, app, token, 4)
	if n := activeRefreshTokens(t, app, app.Fixture.MemberID); n == 0 {
		t.Fatal("ยังไม่ถึงเพดาน ต้องยังไม่เพิกถอน refresh token")
	}

	failChanges(t, app, token, 1)
	if n := activeRefreshTokens(t, app, app.Fixture.MemberID); n != 0 {
		t.Errorf("ครบเพดานแล้วยังเหลือ refresh token ที่ใช้ได้ %d ใบ", n)
	}
}

// คนที่ถือ token เปลี่ยน IP ได้ง่าย ตัวนับจึงต้องผูกกับบัญชี ไม่ใช่ IP
func TestChangePasswordLimitIgnoresIP(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	for i := range 5 {
		ip := fmt.Sprintf("203.0.113.%d:5000", i+1)
		if rec := postChangePassword(t, app, token, ip, wrongPassword, nextPassword); rec.Code != http.StatusUnprocessableEntity {
			t.Fatalf("ครั้งที่ %d: status = %d ต้องการ 422", i+1, rec.Code)
		}
	}
	assertRateLimited(t, postChangePassword(t, app, token, "203.0.113.99:5000", testsupport.TestPassword, nextPassword))
}

// ยิงพร้อมกันต้องไม่ได้โอกาสเดาเกินเพดาน (ไม่งั้นยิงขนาน 100 คำขอก็ได้เดา 100 ครั้ง)
func TestChangePasswordLimitHoldsUnderConcurrency(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	const n = 12
	codes := make(chan int, n)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			codes <- postChangePassword(t, app, token, ipA, wrongPassword, nextPassword).Code
		})
	}
	wg.Wait()
	close(codes)

	got := map[int]int{}
	for c := range codes {
		got[c]++
	}
	if got[http.StatusUnprocessableEntity] != 5 || got[http.StatusTooManyRequests] != n-5 {
		t.Errorf("ได้ %v ต้องการ 422 ×5 และ 429 ×%d", got, n-5)
	}
}

func TestChangePasswordLimitPerAccount(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)

	failChanges(t, app, testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID), 5)

	admin := testsupport.AccessToken(t, app.Pool, app.Fixture.AdminAID)
	rec := postChangePassword(t, app, admin, ipA, testsupport.TestPassword, nextPassword)
	if rec.Code != http.StatusOK {
		t.Fatalf("บัญชีอื่นต้องไม่โดนจำกัด: status = %d (body=%s)", rec.Code, rec.Body.String())
	}
}

func TestChangePasswordSuccessResetsCounter(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	failChanges(t, app, token, 4)
	if rec := postChangePassword(t, app, token, ipA, testsupport.TestPassword, nextPassword); rec.Code != http.StatusOK {
		t.Fatalf("รหัสเดิมถูก: status = %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}

	// ตัวนับเริ่มใหม่ ผิดอีก 4 ครั้งต้องยังเป็น 422 ไม่ใช่ 429
	failChanges(t, app, token, 4)
}

func TestChangePasswordOldFailuresExpire(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	failChanges(t, app, token, 5)
	if _, err := app.Pool.Exec(context.Background(),
		`UPDATE password_change_attempts SET created_at = now() - interval '16 minutes'`); err != nil {
		t.Fatalf("เลื่อนเวลาไม่สำเร็จ: %v", err)
	}

	if rec := postChangePassword(t, app, token, ipA, testsupport.TestPassword, nextPassword); rec.Code != http.StatusOK {
		t.Fatalf("status = %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}
}

// พิมพ์ข้อมูลไม่ครบหรือรหัสใหม่ผิดกติกาไม่ได้ตรวจรหัสเดิม จึงไม่ใช่การเดา และต้องไม่ทำให้เจ้าของโดนล็อก
func TestChangePasswordValidationNotCounted(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)

	for i := range 6 {
		current, next := "", nextPassword // ไม่กรอกรหัสเดิม
		if i%2 == 1 {
			current, next = wrongPassword, "short" // รหัสใหม่ผิดกติกา
		}
		if rec := postChangePassword(t, app, token, ipA, current, next); rec.Code != http.StatusUnprocessableEntity {
			t.Fatalf("ครั้งที่ %d: status = %d ต้องการ 422", i+1, rec.Code)
		}
	}

	if rec := postChangePassword(t, app, token, ipA, testsupport.TestPassword, nextPassword); rec.Code != http.StatusOK {
		t.Fatalf("status = %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}
}

func TestChangePasswordFailedIsAudited(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)
	token := testsupport.AccessToken(t, app.Pool, app.Fixture.MemberID)
	const action = "user.change_password_failed"

	failChanges(t, app, token, 1)
	a := testsupport.LastActivity(t, app.Pool, action)
	if a.Detail["reason"] != "wrong_password" {
		t.Errorf("reason = %v ต้องการ wrong_password", a.Detail["reason"])
	}
	if a.Detail["sessions_revoked"] != false {
		t.Errorf("sessions_revoked = %v ต้องการ false (ยังไม่ถึงเพดาน)", a.Detail["sessions_revoked"])
	}
	if a.ActorID == nil || *a.ActorID != app.Fixture.MemberID {
		t.Errorf("ผู้กระทำต้องเป็นเจ้าของ token แต่ได้ %v", a.ActorID)
	}
	assertNoSecret(t, action, a.Detail, wrongPassword, nextPassword)

	failChanges(t, app, token, 4)
	if a := testsupport.LastActivity(t, app.Pool, action); a.Detail["sessions_revoked"] != true {
		t.Errorf("ครั้งที่ครบเพดาน sessions_revoked = %v ต้องการ true", a.Detail["sessions_revoked"])
	}

	postChangePassword(t, app, token, ipA, testsupport.TestPassword, nextPassword)
	a = testsupport.LastActivity(t, app.Pool, action)
	if a.Detail["reason"] != "rate_limited" {
		t.Errorf("reason = %v ต้องการ rate_limited", a.Detail["reason"])
	}
	assertNoSecret(t, action, a.Detail, testsupport.TestPassword, nextPassword)

	if n := testsupport.CountActivity(t, app.Pool, action); n != 6 {
		t.Errorf("บันทึก %s %d ครั้ง ต้องการ 6 (ผิด 5 + ถูกจำกัด 1)", action, n)
	}
}
