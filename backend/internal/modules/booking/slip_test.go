// เทสสลิปโอนเงิน (AC-9 ช่องว่างสลิปกำพร้า, AC-17 ดูสลิปแบบตรวจสิทธิ์) — T-49, T-51
//
// checklist
//
//	slip_url ชี้ช่องทางที่ตรวจสิทธิ์ /api/v1/bookings/{id}/payments/{pid}/slip       -> TestSlipURLPointsToProtectedEndpoint
//	เจ้าของใบ admin สาขาเดียวกัน super admin → ได้ไฟล์เดิม ชนิดถูก ห้าม cache          -> TestSlipAccess/เปิดได้/*
//	member คนอื่น admin สาขาอื่น รหัสแจ้งชำระมั่ว ใบไม่ตรงกับรายการ → 404 เหมือนกัน  -> TestSlipAccess/ไม่พบ/*
//	ไม่ได้ล็อกอิน → 401                                                           -> TestSlipAccess/ไม่ได้ล็อกอิน
//	แจ้งชำระไม่ผ่าน (ใบคนอื่น ใบรอตรวจ ยอด 0 เวลาอนาคต) → ไม่มีสลิปค้างทั้งใน DB และดิสก์ -> TestRejectedPaymentLeavesNoSlip
//	/uploads/slips/* → 404 · รูปเดโมใน /uploads/<สาขา>/ ยังเปิดได้                   -> TestPublicUploadsDoNotServeSlips
package booking_test

import (
	"bytes"
	"context"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"backend/internal/shared/types"
	"backend/internal/testsupport"
	"backend/internal/timex"
)

const slipBaseURL = "http://localhost:8080"

// slipJPEG คือเนื้อสลิปที่เทสส่งไป — ต้องได้ไบต์ชุดเดิมกลับมาตอนเปิดดู
var slipJPEG = append([]byte{0xFF, 0xD8, 0xFF, 0xE0}, bytes.Repeat([]byte{0x07}, 300)...)

// postPayment แจ้งชำระด้วยค่าที่กำหนดเอง คืน response ให้เทสตรวจเอง
func postPayment(t *testing.T, c client, token, bookingID, amount string, transferredAt time.Time) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	w := multipart.NewWriter(&buf)
	_ = w.WriteField("amount", amount)
	_ = w.WriteField("transferred_at", transferredAt.Format("2006-01-02 15:04"))
	part, err := w.CreateFormFile("slip", "slip.jpg")
	if err != nil {
		t.Fatalf("สร้าง multipart ไม่สำเร็จ: %v", err)
	}
	if _, err := part.Write(slipJPEG); err != nil {
		t.Fatalf("เขียนไฟล์ทดสอบไม่สำเร็จ: %v", err)
	}
	_ = w.Close()

	req := httptest.NewRequest(http.MethodPost, "/api/v1/bookings/"+bookingID+"/payment", &buf)
	req.Header.Set("Content-Type", w.FormDataContentType())
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	c.app.Handler.ServeHTTP(rec, req)
	return rec
}

// latestPayment อ่าน latest_payment ของใบจองผ่าน API ด้วยสิทธิ์เจ้าของ
func latestPayment(t *testing.T, c client, token, bookingID string) (paymentID, slipURL string) {
	t.Helper()
	rec := c.do(t, http.MethodGet, "/api/v1/bookings/"+bookingID, token, "")
	assertStatus(t, rec, http.StatusOK)
	p, _ := data(t, rec)["latest_payment"].(map[string]any)
	if p == nil {
		t.Fatalf("ใบจอง %s ไม่มี latest_payment: %s", bookingID, rec.Body.String())
	}
	paymentID, _ = p["id"].(string)
	slipURL, _ = p["slip_url"].(string)
	return paymentID, slipURL
}

func insertMember(t *testing.T, c client, email string) types.UserID {
	t.Helper()
	var id types.UserID
	if err := c.app.Pool.QueryRow(context.Background(),
		`INSERT INTO users (email, password_hash, first_name, last_name, role)
		 VALUES ($1, '', 'สมาชิก', 'อีกคน', 'member') RETURNING id`, email).Scan(&id); err != nil {
		t.Fatalf("สร้างสมาชิกไม่สำเร็จ: %v", err)
	}
	return id
}

func countSlips(t *testing.T, c client) int {
	t.Helper()
	var n int
	if err := c.app.Pool.QueryRow(context.Background(), `SELECT count(*) FROM payment_slips`).Scan(&n); err != nil {
		t.Fatalf("นับสลิปไม่ได้: %v", err)
	}
	return n
}

// countSlipFiles นับไฟล์ใต้ <UPLOAD_DIR>/slips — สลิปต้องไม่ถูกเขียนลงดิสก์อีกแล้ว
func countSlipFiles(t *testing.T, c client) int {
	t.Helper()
	n := 0
	_ = filepath.Walk(filepath.Join(c.app.UploadDir, "slips"), func(_ string, info os.FileInfo, err error) error {
		if err == nil && !info.IsDir() {
			n++
		}
		return nil
	})
	return n
}

// paidBooking สร้างใบจองรายวันในสาขา A ของสมาชิก fixture แล้วแจ้งชำระพร้อมสลิป
func paidBooking(t *testing.T, c client) (bookingID, paymentID, slipURL, ownerToken string) {
	t.Helper()
	ownerToken = testsupport.AccessToken(t, c.app.Pool, c.app.Fixture.MemberID)
	room := insertRoom(t, c, c.app.Fixture.BranchAID, "daily", 1200)
	bookingID, _ = createBooking(t, c, ownerToken, room, "daily", 2)
	rec := postPayment(t, c, ownerToken, bookingID, "3600", timex.Now().Add(-time.Hour))
	assertStatus(t, rec, http.StatusOK)
	paymentID, slipURL = latestPayment(t, c, ownerToken, bookingID)
	return bookingID, paymentID, slipURL, ownerToken
}

func slipPath(bookingID, paymentID string) string {
	return "/api/v1/bookings/" + bookingID + "/payments/" + paymentID + "/slip"
}

func TestSlipURLPointsToProtectedEndpoint(t *testing.T) {
	c := client{app: testsupport.NewApp(t)}
	bookingID, paymentID, slipURL, _ := paidBooking(t, c)

	if want := slipBaseURL + slipPath(bookingID, paymentID); slipURL != want {
		t.Errorf("slip_url = %q ต้องการ %q", slipURL, want)
	}
	if n := countSlipFiles(t, c); n != 0 {
		t.Errorf("มีไฟล์สลิปบนดิสก์ %d ไฟล์ สลิปต้องอยู่ในฐานข้อมูลเท่านั้น", n)
	}
}

func TestSlipAccess(t *testing.T) {
	c := client{app: testsupport.NewApp(t)}
	f := c.app.Fixture
	bookingID, paymentID, _, ownerToken := paidBooking(t, c)
	path := slipPath(bookingID, paymentID)

	t.Run("เปิดได้", func(t *testing.T) {
		for name, token := range map[string]string{
			"เจ้าของใบ":          ownerToken,
			"admin สาขาเดียวกัน": testsupport.AccessToken(t, c.app.Pool, f.AdminAID),
			"super admin": testsupport.AccessToken(t, c.app.Pool, f.SuperAdminID),
		} {
			t.Run(name, func(t *testing.T) {
				rec := c.do(t, http.MethodGet, path, token, "")
				assertStatus(t, rec, http.StatusOK)
				if ct := rec.Header().Get("Content-Type"); ct != "image/jpeg" {
					t.Errorf("Content-Type = %q ต้องการ image/jpeg", ct)
				}
				if cc := rec.Header().Get("Cache-Control"); !strings.Contains(cc, "no-store") || !strings.Contains(cc, "private") {
					t.Errorf("Cache-Control = %q ต้องมี private และ no-store", cc)
				}
				if !bytes.Equal(rec.Body.Bytes(), slipJPEG) {
					t.Error("เนื้อสลิปที่ได้ไม่ตรงกับที่แจ้งชำระ")
				}
			})
		}
	})

	t.Run("ไม่พบ", func(t *testing.T) {
		other := insertMember(t, c, "other.member@wisetsuk.test")
		otherBooking, _ := createBooking(t, c, testsupport.AccessToken(t, c.app.Pool, other),
			insertRoom(t, c, f.BranchAID, "daily", 900), "daily", 10)

		cases := map[string]struct{ path, token string }{
			"member คนอื่น":         {path, testsupport.AccessToken(t, c.app.Pool, other)},
			"admin สาขาอื่น":        {path, testsupport.AccessToken(t, c.app.Pool, f.AdminBID)},
			"รหัสแจ้งชำระไม่มีจริง": {slipPath(bookingID, "pay-999999"), ownerToken},
			"ใบจองไม่ตรงกับรายการ":  {slipPath(otherBooking, paymentID), testsupport.AccessToken(t, c.app.Pool, f.SuperAdminID)},
		}
		for name, tc := range cases {
			t.Run(name, func(t *testing.T) {
				rec := c.do(t, http.MethodGet, tc.path, tc.token, "")
				assertStatus(t, rec, http.StatusNotFound)
				if bytes.Equal(rec.Body.Bytes(), slipJPEG) {
					t.Error("ได้เนื้อสลิปกลับมาทั้งที่ไม่มีสิทธิ์")
				}
			})
		}
	})

	t.Run("ไม่ได้ล็อกอิน", func(t *testing.T) {
		assertStatus(t, c.do(t, http.MethodGet, path, "", ""), http.StatusUnauthorized)
	})
}

func TestRejectedPaymentLeavesNoSlip(t *testing.T) {
	c := client{app: testsupport.NewApp(t)}
	f := c.app.Fixture
	owner := testsupport.AccessToken(t, c.app.Pool, f.MemberID)
	room := insertRoom(t, c, f.BranchAID, "daily", 1200)
	pending, _ := createBooking(t, c, owner, room, "daily", 2)

	// ใบที่รอตรวจอยู่แล้ว: แจ้งชำระครั้งแรกผ่าน แล้วนับสลิปหลังจากนั้น
	awaiting, _ := createBooking(t, c, owner, insertRoom(t, c, f.BranchAID, "daily", 1200), "daily", 6)
	assertStatus(t, postPayment(t, c, owner, awaiting, "3600", timex.Now().Add(-time.Hour)), http.StatusOK)

	before := countSlips(t, c)
	other := testsupport.AccessToken(t, c.app.Pool, insertMember(t, c, "intruder@wisetsuk.test"))
	cases := map[string]struct {
		token, booking, amount string
		at                     time.Time
	}{
		"ใบของคนอื่น":     {other, pending, "3600", timex.Now().Add(-time.Hour)},
		"ใบที่รอตรวจอยู่": {owner, awaiting, "3600", timex.Now().Add(-time.Hour)},
		"ยอด 0":        {owner, pending, "0", timex.Now().Add(-time.Hour)},
		"เวลาโอนอนาคต": {owner, pending, "3600", timex.Now().Add(time.Hour)},
	}
	for name, tc := range cases {
		t.Run(name, func(t *testing.T) {
			rec := postPayment(t, c, tc.token, tc.booking, tc.amount, tc.at)
			if rec.Code < 400 {
				t.Fatalf("แจ้งชำระต้องไม่ผ่าน แต่ได้ %d (body=%s)", rec.Code, rec.Body.String())
			}
			if after := countSlips(t, c); after != before {
				t.Errorf("สลิปในฐานข้อมูลเพิ่มจาก %d เป็น %d ทั้งที่แจ้งชำระไม่ผ่าน", before, after)
			}
		})
	}
	if n := countSlipFiles(t, c); n != 0 {
		t.Errorf("มีไฟล์สลิปบนดิสก์ %d ไฟล์", n)
	}
}

func TestPublicUploadsDoNotServeSlips(t *testing.T) {
	c := client{app: testsupport.NewApp(t)}

	write := func(rel string) {
		t.Helper()
		p := filepath.Join(c.app.UploadDir, filepath.FromSlash(rel))
		if err := os.MkdirAll(filepath.Dir(p), 0o750); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(p, slipJPEG, 0o640); err != nil {
			t.Fatal(err)
		}
	}
	// สลิปเก่าที่อาจค้างบนดิสก์จากระบบเดิม ต้องเปิดผ่านช่องทางสาธารณะไม่ได้แล้ว
	write("slips/2026/12/old-slip.jpg")
	write("branch-a/cover.jpg")

	assertStatus(t, c.do(t, http.MethodGet, "/uploads/slips/2026/12/old-slip.jpg", "", ""), http.StatusNotFound)
	assertStatus(t, c.do(t, http.MethodGet, "/uploads/slips/../slips/2026/12/old-slip.jpg", "", ""), http.StatusNotFound)
	assertStatus(t, c.do(t, http.MethodGet, "/uploads/branch-a/cover.jpg", "", ""), http.StatusOK)
}
