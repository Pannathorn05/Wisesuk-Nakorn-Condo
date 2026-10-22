// เทสข้อมูลคำขอใน activity log และกฎที่ DB บังคับ (AC-13)
//
// checklist เทียบกับ backend/docs/05-reporting/002-activity-log/spec.md
//
//	user_agent จาก header · request_id ตรงกับ X-Request-ID ที่ตอบกลับ    -> TestActivityLogStoresRequestMeta
//	ค่าจาก header ยาวเกินถูกตัด (512 / 128)                              -> TestActivityLogTruncatesLongHeaders
//	GET /admin/activity-logs ส่ง user_agent request_id · actor_role null -> TestActivityLogAPIShowsMetaAndAnonymousFailure
//	DB: บทบาทว่างได้เฉพาะ auth.login_failed · ความยาวเกินถูกปฏิเสธ        -> TestActivityLogDatabaseRules
package reporting_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"backend/internal/testsupport"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	m.Run()
}

func send(t *testing.T, app testsupport.App, method, path, body string, headers map[string]string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(method, path, strings.NewReader(body))
	if body != "" {
		req.Header.Set("Content-Type", "application/json")
	}
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	rec := httptest.NewRecorder()
	app.Handler.ServeHTTP(rec, req)
	return rec
}

// metaOf อ่าน user_agent และ request_id ของบันทึกล่าสุดของการกระทำนี้
func metaOf(t *testing.T, app testsupport.App, action string) (ua, rid string) {
	t.Helper()
	if err := app.Pool.QueryRow(context.Background(),
		`SELECT user_agent, request_id FROM activity_logs WHERE action = $1 ORDER BY id DESC LIMIT 1`,
		action).Scan(&ua, &rid); err != nil {
		t.Fatalf("อ่าน activity log %s ไม่ได้: %v", action, err)
	}
	return ua, rid
}

const loginBody = `{"email":"member@wisetsuk.test","password":"` + testsupport.TestPassword + `"}`

func TestActivityLogStoresRequestMeta(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)

	rec := send(t, app, http.MethodPost, "/api/v1/auth/login", loginBody,
		map[string]string{"User-Agent": "WisetsukTest/1.0 (Windows)"})
	if rec.Code != http.StatusOK {
		t.Fatalf("ล็อกอิน status = %d (body=%s)", rec.Code, rec.Body.String())
	}

	ua, rid := metaOf(t, app, "auth.login")
	if ua != "WisetsukTest/1.0 (Windows)" {
		t.Errorf("user_agent = %q ต้องตรงกับ header", ua)
	}
	if want := rec.Header().Get("X-Request-ID"); rid == "" || rid != want {
		t.Errorf("request_id = %q ต้องตรงกับ X-Request-ID ที่ตอบกลับ %q", rid, want)
	}
}

func TestActivityLogTruncatesLongHeaders(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)

	rec := send(t, app, http.MethodPost, "/api/v1/auth/login", loginBody, map[string]string{
		"User-Agent":   strings.Repeat("ก", 600),
		"X-Request-ID": strings.Repeat("r", 200),
	})
	if rec.Code != http.StatusOK {
		t.Fatalf("ล็อกอิน status = %d (body=%s)", rec.Code, rec.Body.String())
	}

	ua, rid := metaOf(t, app, "auth.login")
	if n := len([]rune(ua)); n != 512 {
		t.Errorf("user_agent ยาว %d ตัวอักษร ต้องถูกตัดที่ 512", n)
	}
	if n := len([]rune(rid)); n != 128 {
		t.Errorf("request_id ยาว %d ตัวอักษร ต้องถูกตัดที่ 128", n)
	}
}

func TestActivityLogAPIShowsMetaAndAnonymousFailure(t *testing.T) {
	t.Parallel()
	app := testsupport.NewApp(t)

	rec := send(t, app, http.MethodPost, "/api/v1/auth/login",
		`{"email":"nobody@wisetsuk.test","password":"wrong-password"}`,
		map[string]string{"User-Agent": "Attacker/0.1"})
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("ล็อกอินผิดต้องได้ 401 แต่ได้ %d (body=%s)", rec.Code, rec.Body.String())
	}

	super := testsupport.AccessToken(t, app.Pool, app.Fixture.SuperAdminID)
	rec = send(t, app, http.MethodGet, "/api/v1/admin/activity-logs?action=auth.login_failed", "",
		map[string]string{"Authorization": "Bearer " + super})
	if rec.Code != http.StatusOK {
		t.Fatalf("ดูประวัติ status = %d (body=%s)", rec.Code, rec.Body.String())
	}

	var body struct {
		Data []map[string]any `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("อ่าน response ไม่ได้: %v", err)
	}
	if len(body.Data) != 1 {
		t.Fatalf("ต้องมี auth.login_failed 1 รายการ แต่ได้ %d: %s", len(body.Data), rec.Body.String())
	}
	row := body.Data[0]
	if v, ok := row["actor_role"]; !ok || v != nil {
		t.Errorf("actor_role ต้องเป็น null สำหรับอีเมลที่ไม่มีในระบบ แต่ได้ %v (มี key=%v)", v, ok)
	}
	if row["user_agent"] != "Attacker/0.1" {
		t.Errorf("user_agent = %v ต้องการ Attacker/0.1", row["user_agent"])
	}
	if rid, _ := row["request_id"].(string); rid == "" {
		t.Error("request_id ต้องไม่ว่าง")
	}
}

func TestActivityLogDatabaseRules(t *testing.T) {
	t.Parallel()
	pool := testsupport.NewDatabase(t)
	ctx := context.Background()

	if _, err := pool.Exec(ctx,
		`INSERT INTO activity_logs (actor_role, action) VALUES (NULL, 'auth.login_failed')`); err != nil {
		t.Errorf("auth.login_failed ต้องบันทึกได้โดยไม่มีบทบาท: %v", err)
	}

	cases := map[string]struct{ sql, constraint string }{
		"บทบาทว่างกับการกระทำอื่น": {
			`INSERT INTO activity_logs (actor_role, action) VALUES (NULL, 'room.update')`,
			"activity_logs_role_required"},
		"user_agent ยาวเกิน": {
			`INSERT INTO activity_logs (actor_role, action, user_agent) VALUES ('member', 'auth.login', repeat('x', 513))`,
			"activity_logs_user_agent_len"},
		"request_id ยาวเกิน": {
			`INSERT INTO activity_logs (actor_role, action, request_id) VALUES ('member', 'auth.login', repeat('x', 129))`,
			"activity_logs_request_id_len"},
	}
	for name, c := range cases {
		t.Run(name, func(t *testing.T) {
			_, err := pool.Exec(ctx, c.sql)
			if err == nil || !strings.Contains(err.Error(), c.constraint) {
				t.Errorf("ต้องชน %s แต่ได้: %v", c.constraint, err)
			}
		})
	}
}
