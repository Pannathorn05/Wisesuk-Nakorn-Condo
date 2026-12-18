// เทสอัปโหลดรูปโปรไฟล์ POST /api/v1/me/avatar (AC-29)
//
// ยิงผ่าน router ตัวจริง เพราะสิ่งที่ต้องพิสูจน์อยู่ที่ชั้น HTTP: multipart, สิทธิ์, และ URL ที่เปิดได้จริง
//
//	อัปโหลด JPEG → avatar_url เป็น /files/:id ที่เปิดได้ · GET /me เห็นค่าใหม่ · ประวัติ changes.avatar_url -> TestUploadAvatarSetsProfileImage
//	admin ใช้ได้เหมือน member                                                       -> TestUploadAvatarWorksForAdmin
//	ไม่ใช่รูป / ไม่แนบไฟล์ → 400 · ไม่ล็อกอิน → 401 · ทุกกรณีรูปเดิมไม่เปลี่ยน              -> TestUploadAvatarRejects
//
// ลบรูปโปรไฟล์ DELETE /api/v1/me/avatar
//
//	ลบแล้ว avatar_url เป็นค่าว่าง · ประวัติ changes.avatar_url · ลบซ้ำ = 200 ไม่บันทึกประวัติซ้ำ -> TestDeleteAvatar
//	ไม่ล็อกอิน → 401                                                                -> TestDeleteAvatarRequiresLogin
package account_test

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"backend/internal/shared/types"
	"backend/internal/testsupport"
)

const testBaseURL = "http://localhost:8080"

// fakeJPEG มีไบต์นำของ JPEG ถูกต้อง ระบบตรวจชนิดจากเนื้อไฟล์จึงนับเป็นรูป
var fakeJPEG = append([]byte{0xFF, 0xD8, 0xFF, 0xE0}, bytes.Repeat([]byte{0x01}, 256)...)

// uploadAvatar ส่ง multipart ไป /me/avatar · field ว่าง = ไม่แนบไฟล์ (ส่งแค่ฟิลด์ข้อความ)
func uploadAvatar(t *testing.T, app testsupport.App, token, field string, content []byte) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	w := multipart.NewWriter(&buf)
	if field != "" {
		part, err := w.CreateFormFile(field, "avatar.jpg")
		if err != nil {
			t.Fatalf("สร้าง multipart ไม่สำเร็จ: %v", err)
		}
		if _, err := part.Write(content); err != nil {
			t.Fatalf("เขียนไฟล์ทดสอบไม่สำเร็จ: %v", err)
		}
	} else {
		_ = w.WriteField("note", "ไม่มีไฟล์")
	}
	_ = w.Close()

	req := httptest.NewRequest(http.MethodPost, "/api/v1/me/avatar", &buf)
	req.Header.Set("Content-Type", w.FormDataContentType())
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	app.Handler.ServeHTTP(rec, req)
	return rec
}

func getJSON(t *testing.T, app testsupport.App, path, token string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodGet, path, nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	app.Handler.ServeHTTP(rec, req)
	return rec
}

func deleteAvatar(t *testing.T, app testsupport.App, token string) *httptest.ResponseRecorder {
	t.Helper()
	req := httptest.NewRequest(http.MethodDelete, "/api/v1/me/avatar", nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	app.Handler.ServeHTTP(rec, req)
	return rec
}

func avatarURLOf(t *testing.T, rec *httptest.ResponseRecorder) string {
	t.Helper()
	var body struct {
		Data struct {
			AvatarURL string `json:"avatar_url"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatalf("อ่าน body ไม่ได้: %v (body=%s)", err, rec.Body.String())
	}
	return body.Data.AvatarURL
}

func currentAvatar(t *testing.T, app testsupport.App, userID types.UserID) string {
	t.Helper()
	rec := getJSON(t, app, "/api/v1/me", testsupport.AccessToken(t, app.Pool, userID))
	if rec.Code != http.StatusOK {
		t.Fatalf("GET /me ได้ %d (body=%s)", rec.Code, rec.Body.String())
	}
	return avatarURLOf(t, rec)
}

func TestUploadAvatarSetsProfileImage(t *testing.T) {
	app := testsupport.NewApp(t)
	member := app.Fixture.MemberID
	token := testsupport.AccessToken(t, app.Pool, member)

	rec := uploadAvatar(t, app, token, "image", fakeJPEG)
	if rec.Code != http.StatusOK {
		t.Fatalf("อัปโหลดรูปโปรไฟล์ได้ %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}
	url := avatarURLOf(t, rec)
	if !strings.HasPrefix(url, testBaseURL+"/files/") {
		t.Fatalf("avatar_url = %q ต้องเป็น %s/files/:id", url, testBaseURL)
	}

	if got := currentAvatar(t, app, member); got != url {
		t.Errorf("GET /me avatar_url = %q ต้องเป็นค่าที่เพิ่งอัปโหลด %q", got, url)
	}

	// URL ที่ได้ต้องเปิดได้จริงและได้ไฟล์เดิมกลับมา
	img := getJSON(t, app, strings.TrimPrefix(url, testBaseURL), "")
	if img.Code != http.StatusOK || img.Header().Get("Content-Type") != "image/jpeg" {
		t.Fatalf("เปิด %s ได้ %d %q ต้องการ 200 image/jpeg", url, img.Code, img.Header().Get("Content-Type"))
	}
	if !bytes.Equal(img.Body.Bytes(), fakeJPEG) {
		t.Error("เนื้อไฟล์ที่เปิดได้ไม่ตรงกับที่อัปโหลด")
	}

	a := testsupport.LastActivity(t, app.Pool, "user.update_profile")
	if from, to, ok := testsupport.Change(a.Detail, "avatar_url"); !ok || from != "" || to != url {
		t.Errorf("changes.avatar_url = %v → %v (ok=%v) ต้องการ '' → %s", from, to, ok, url)
	}
}

func TestUploadAvatarWorksForAdmin(t *testing.T) {
	app := testsupport.NewApp(t)
	admin := app.Fixture.AdminAID

	rec := uploadAvatar(t, app, testsupport.AccessToken(t, app.Pool, admin), "image", fakeJPEG)
	if rec.Code != http.StatusOK {
		t.Fatalf("admin อัปโหลดรูปโปรไฟล์ได้ %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}
	if got := currentAvatar(t, app, admin); !strings.HasPrefix(got, testBaseURL+"/files/") {
		t.Errorf("avatar_url ของ admin = %q", got)
	}
}

func TestDeleteAvatar(t *testing.T) {
	app := testsupport.NewApp(t)
	member := app.Fixture.MemberID
	token := testsupport.AccessToken(t, app.Pool, member)

	up := uploadAvatar(t, app, token, "image", fakeJPEG)
	if up.Code != http.StatusOK {
		t.Fatalf("อัปโหลดรูปก่อนลบได้ %d (body=%s)", up.Code, up.Body.String())
	}
	uploaded := avatarURLOf(t, up)

	rec := deleteAvatar(t, app, token)
	if rec.Code != http.StatusOK {
		t.Fatalf("ลบรูปโปรไฟล์ได้ %d ต้องการ 200 (body=%s)", rec.Code, rec.Body.String())
	}
	if got := avatarURLOf(t, rec); got != "" {
		t.Errorf("คำตอบหลังลบ avatar_url = %q ต้องเป็นค่าว่าง", got)
	}
	if got := currentAvatar(t, app, member); got != "" {
		t.Errorf("GET /me หลังลบ avatar_url = %q ต้องเป็นค่าว่าง", got)
	}

	a := testsupport.LastActivity(t, app.Pool, "user.update_profile")
	if from, to, ok := testsupport.Change(a.Detail, "avatar_url"); !ok || from != uploaded || to != "" {
		t.Errorf("changes.avatar_url = %v → %v (ok=%v) ต้องการ %s → ''", from, to, ok, uploaded)
	}

	// ลบซ้ำตอนไม่มีรูปแล้ว = สำเร็จเฉย ๆ ไม่มีอะไรเปลี่ยน จึงไม่ต้องมีประวัติเพิ่ม
	before := testsupport.CountActivity(t, app.Pool, "user.update_profile")
	if again := deleteAvatar(t, app, token); again.Code != http.StatusOK {
		t.Fatalf("ลบซ้ำได้ %d ต้องการ 200 (body=%s)", again.Code, again.Body.String())
	}
	if after := testsupport.CountActivity(t, app.Pool, "user.update_profile"); after != before {
		t.Errorf("ลบซ้ำตอนไม่มีรูป ประวัติเพิ่มจาก %d เป็น %d ต้องไม่เพิ่ม", before, after)
	}
}

func TestDeleteAvatarRequiresLogin(t *testing.T) {
	app := testsupport.NewApp(t)
	if rec := deleteAvatar(t, app, ""); rec.Code != http.StatusUnauthorized {
		t.Fatalf("ไม่ล็อกอินลบรูปได้ %d ต้องการ 401 (body=%s)", rec.Code, rec.Body.String())
	}
}

func TestUploadAvatarRejects(t *testing.T) {
	app := testsupport.NewApp(t)
	member := app.Fixture.MemberID
	token := testsupport.AccessToken(t, app.Pool, member)

	cases := []struct {
		name    string
		token   string
		field   string
		content []byte
		want    int
	}{
		{"ไฟล์ไม่ใช่รูป", token, "image", []byte("นี่คือข้อความ ไม่ใช่รูป"), http.StatusBadRequest},
		{"ไม่แนบไฟล์", token, "", nil, http.StatusBadRequest},
		{"แนบผิดช่อง", token, "file", fakeJPEG, http.StatusBadRequest},
		{"ไม่ได้ล็อกอิน", "", "image", fakeJPEG, http.StatusUnauthorized},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			rec := uploadAvatar(t, app, tc.token, tc.field, tc.content)
			if rec.Code != tc.want {
				t.Fatalf("ได้ %d ต้องการ %d (body=%s)", rec.Code, tc.want, rec.Body.String())
			}
			if got := currentAvatar(t, app, member); got != "" {
				t.Errorf("อัปโหลดไม่สำเร็จแต่รูปโปรไฟล์เปลี่ยนเป็น %q", got)
			}
		})
	}
}
