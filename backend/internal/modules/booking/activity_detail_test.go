// เทสรายละเอียดของ activity log ฝั่งการจอง (AC-13)
//
// checklist เทียบกับตาราง key ใน backend/docs/05-reporting/002-activity-log/spec.md
//
//	booking.create          code stay_type room_number total_amount        -> TestBookingActivityDetail/create
//	booking.submit_payment  + amount, changes.status pending→awaiting      -> TestBookingActivityDetail/submit_payment
//	booking.reject          + reason, changes.status awaiting→pending      -> TestBookingActivityDetail/reject
//	booking.approve         + changes.status awaiting→approved             -> TestBookingActivityDetail/approve
//	booking.set_appointment + note, changes.appointment_at                 -> TestBookingActivityDetail/set_appointment
//	booking.cancel          + changes.status pending→cancelled             -> TestBookingActivityDetail/cancel
package booking_test

import (
	"fmt"
	"net/http"
	"testing"
	"time"

	"backend/internal/testsupport"
)

var bookingLabels = []string{"code", "stay_type", "room_number"}

func assertStatusChange(t *testing.T, detail map[string]any, from, to string) {
	t.Helper()
	gotFrom, gotTo, ok := testsupport.Change(detail, "status")
	if !ok {
		t.Fatalf("detail.changes ต้องมี status แต่ได้ %v", detail)
	}
	if gotFrom != from || gotTo != to {
		t.Errorf("changes.status = %v → %v ต้องการ %s → %s", gotFrom, gotTo, from, to)
	}
}

func TestBookingActivityDetail(t *testing.T) {
	t.Parallel()
	c := client{app: testsupport.NewApp(t)}
	pool := c.app.Pool
	member := testsupport.AccessToken(t, pool, c.app.Fixture.MemberID)
	adminA := testsupport.AccessToken(t, pool, c.app.Fixture.AdminAID)
	monthly := insertRoom(t, c, c.app.Fixture.BranchAID, "monthly", 3400)

	id, code := createBooking(t, c, member, monthly, "monthly", 3)

	t.Run("create", func(t *testing.T) {
		a := testsupport.LastActivity(t, pool, "booking.create")
		testsupport.RequireDetail(t, "booking.create", a.Detail, append(bookingLabels, "total_amount")...)
		if a.Detail["code"] != code {
			t.Errorf("code = %v ต้องการ %s", a.Detail["code"], code)
		}
		if a.Detail["stay_type"] != "monthly" {
			t.Errorf("stay_type = %v ต้องการ monthly", a.Detail["stay_type"])
		}
	})

	submitPayment(t, c, member, id)
	t.Run("submit_payment", func(t *testing.T) {
		a := testsupport.LastActivity(t, pool, "booking.submit_payment")
		testsupport.RequireDetail(t, "booking.submit_payment", a.Detail, append(bookingLabels, "amount")...)
		assertStatusChange(t, a.Detail, "pending_payment", "awaiting_review")
	})

	t.Run("reject", func(t *testing.T) {
		rec := c.do(t, http.MethodPost, "/api/v1/admin/bookings/"+id+"/reject", adminA, `{"reason":"ยอดเงินไม่ครบ"}`)
		assertStatus(t, rec, http.StatusOK)
		a := testsupport.LastActivity(t, pool, "booking.reject")
		testsupport.RequireDetail(t, "booking.reject", a.Detail, append(bookingLabels, "reason")...)
		if a.Detail["reason"] != "ยอดเงินไม่ครบ" {
			t.Errorf("reason = %v ต้องการ ยอดเงินไม่ครบ", a.Detail["reason"])
		}
		assertStatusChange(t, a.Detail, "awaiting_review", "pending_payment")
	})

	submitPayment(t, c, member, id)
	t.Run("approve", func(t *testing.T) {
		rec := c.do(t, http.MethodPost, "/api/v1/admin/bookings/"+id+"/approve", adminA, "")
		assertStatus(t, rec, http.StatusOK)
		a := testsupport.LastActivity(t, pool, "booking.approve")
		testsupport.RequireDetail(t, "booking.approve", a.Detail, bookingLabels...)
		assertStatusChange(t, a.Detail, "awaiting_review", "approved")
	})

	t.Run("set_appointment", func(t *testing.T) {
		at := time.Now().Add(72 * time.Hour).UTC().Format(time.RFC3339)
		rec := c.do(t, http.MethodPut, "/api/v1/admin/bookings/"+id+"/appointment", adminA,
			fmt.Sprintf(`{"appointment_at":%q,"note":"นำบัตรประชาชนมาด้วย"}`, at))
		assertStatus(t, rec, http.StatusOK)
		a := testsupport.LastActivity(t, pool, "booking.set_appointment")
		testsupport.RequireDetail(t, "booking.set_appointment", a.Detail, append(bookingLabels, "note")...)
		from, to, ok := testsupport.Change(a.Detail, "appointment_at")
		if !ok || from != nil || to == nil {
			t.Errorf("changes.appointment_at ต้องเป็น null → วันนัด แต่ได้ %v → %v (ok=%v)", from, to, ok)
		}
	})

	t.Run("cancel", func(t *testing.T) {
		daily := insertRoom(t, c, c.app.Fixture.BranchAID, "daily", 900)
		other, _ := createBooking(t, c, member, daily, "daily", 5)
		rec := c.do(t, http.MethodPost, "/api/v1/bookings/"+other+"/cancel", member, "")
		assertStatus(t, rec, http.StatusOK)
		a := testsupport.LastActivity(t, pool, "booking.cancel")
		testsupport.RequireDetail(t, "booking.cancel", a.Detail, bookingLabels...)
		assertStatusChange(t, a.Detail, "pending_payment", "cancelled")
	})
}
