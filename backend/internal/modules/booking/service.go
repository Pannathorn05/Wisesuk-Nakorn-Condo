package booking

import (
	"context"
	"errors"
	"maps"
	"time"

	"backend/internal/database"
	"backend/internal/httpx"
	"backend/internal/middleware"
	"backend/internal/modules/room"
	"backend/internal/shared/access"
	"backend/internal/shared/audit"
	"backend/internal/shared/types"
	"backend/internal/storage"
	"backend/internal/timex"
	"backend/internal/validate"
)

// Rooms / Branches / Notifier คือสัญญาที่ module นี้ต้องการจาก module อื่น
// ประกาศไว้ฝั่งผู้ใช้งาน ทำให้ booking ไม่ต้องผูกกับ module เหล่านั้นตรง ๆ
// และทดสอบแยกได้ด้วยการใส่ของปลอมเข้ามาแทน
type Rooms interface {
	LockForBooking(ctx context.Context, roomID types.RoomID) (*room.Room, error)
	IsAvailable(ctx context.Context, roomID types.RoomID, checkIn, checkOut *time.Time) (bool, error)
	MarkOccupied(ctx context.Context, roomID types.RoomID, branchID types.BranchID) error
	ReleaseIfIdle(ctx context.Context, roomID types.RoomID, branchID types.BranchID) error
}

type Branches interface {
	ContractFee(ctx context.Context, branchID types.BranchID) (float64, error)
}

type Notifier interface {
	Notify(ctx context.Context, userID types.UserID, title, body, link string)
}

type Service struct {
	repo     *Repository
	tx       *database.TxManager
	rooms    Rooms
	branches Branches
	notifier Notifier
	audit    *audit.Recorder
	baseURL  string // PUBLIC_BASE_URL สำหรับประกอบ slip_url
}

func NewService(repo *Repository, tx *database.TxManager, rooms Rooms, branches Branches, notifier Notifier, rec *audit.Recorder, publicBaseURL string) *Service {
	return &Service{repo: repo, tx: tx, rooms: rooms, branches: branches, notifier: notifier, audit: rec, baseURL: publicBaseURL}
}

var errRoomTaken = httpx.ErrRoomUnavailable

// hideCrossBranch เปลี่ยน 403 เป็น 404 สำหรับการเข้าถึงใบจองรายชิ้น
//
// การระบุ ?branch_id= ของสาขาอื่นตอบ 403 ได้ เพราะรายชื่อสาขาเป็นข้อมูลสาธารณะอยู่แล้ว
// แต่การเปิดใบจองด้วยรหัสต้องไม่ยืนยันว่ารหัสนั้นมีจริง ไม่งั้นไล่เดารหัสได้ (AC-4)
func hideCrossBranch(err error) error {
	if errors.Is(err, httpx.ErrForbidden) {
		return httpx.ErrNotFound
	}
	return err
}

// เหตุผลที่เปลี่ยนสถานะการจองไม่ได้ ประกาศไว้ที่เดียวแทนการเขียนซ้ำตรงจุดที่ใช้
var (
	errPaymentNotAllowed = httpx.InvalidState("รายการจองนี้ไม่อยู่ในสถานะที่แจ้งชำระเงินได้")
	errCancelNeedsAdmin  = httpx.InvalidState("รายการจองนี้ไม่สามารถยกเลิกเองได้ กรุณาติดต่อผู้ดูแลระบบของสาขา")
	errNotAwaitingReview = httpx.InvalidState("รายการจองนี้ไม่ได้อยู่ในสถานะรอตรวจสอบ")
)

type CreateInput struct {
	RoomID   types.RoomID `json:"room_id"`
	StayType string       `json:"stay_type"`

	GuestFirstName    string `json:"guest_first_name"`
	GuestLastName     string `json:"guest_last_name"`
	GuestPhone        string `json:"guest_phone"`
	EmergencyPhone    string `json:"emergency_phone"`
	EmergencyRelation string `json:"emergency_relation"`

	// รายวัน
	CheckInDate  string `json:"check_in_date"`  // YYYY-MM-DD
	CheckOutDate string `json:"check_out_date"` // YYYY-MM-DD
	// รายเดือน
	MoveInDate   string `json:"move_in_date"`
	ContractDate string `json:"contract_date"`
}

// Create ทำรายการจองทั้งหมดใน transaction เดียว
//
// transaction ถูกส่งผ่าน context จึงครอบทั้งการล็อกห้อง (module room),
// การอ่านค่าธรรมเนียมของสาขา (module branch) และการเขียนตาราง bookings
// ถ้ามีขั้นตอนใดล้ม ทุกอย่างถูก rollback พร้อมกัน
func (s *Service) Create(ctx context.Context, identity middleware.Identity, in CreateInput, ip string) (*Booking, error) {
	v := validate.New()
	firstName := v.Required("guest_first_name", in.GuestFirstName)
	lastName := v.Required("guest_last_name", in.GuestLastName)
	phone := v.Phone("guest_phone", in.GuestPhone, true)
	emergencyPhone := v.Phone("emergency_phone", in.EmergencyPhone, false)

	stayType := types.StayType(in.StayType)
	v.Check(stayType.Valid(), "stay_type", "ประเภทการเข้าพักต้องเป็น daily หรือ monthly")
	v.Check(in.RoomID != 0, "room_id", "กรุณาเลือกห้องพัก")

	var checkIn, checkOut, moveIn, contractDate *time.Time
	var nights *int

	switch stayType {
	case types.StayDaily:
		checkIn = parseDate(v, "check_in_date", in.CheckInDate, true)
		checkOut = parseDate(v, "check_out_date", in.CheckOutDate, true)
		if checkIn != nil && checkOut != nil {
			if !checkOut.After(*checkIn) {
				v.Check(false, "check_out_date", "วันเช็คเอาท์ต้องอยู่หลังวันเข้าพัก")
			} else {
				n := int(checkOut.Sub(*checkIn).Hours() / 24)
				nights = &n
			}
		}
		if checkIn != nil && timex.IsPastDate(*checkIn) {
			v.Check(false, "check_in_date", "วันเข้าพักต้องไม่เป็นวันที่ผ่านมาแล้ว")
		}
	case types.StayMonthly:
		moveIn = parseDate(v, "move_in_date", in.MoveInDate, true)
		contractDate = parseDate(v, "contract_date", in.ContractDate, false)
		if moveIn != nil && timex.IsPastDate(*moveIn) {
			v.Check(false, "move_in_date", "วันที่ต้องการเข้าอยู่ต้องไม่เป็นวันที่ผ่านมาแล้ว")
		}
	}

	if err := v.Err(); err != nil {
		return nil, err
	}

	var (
		created    *Booking
		roomNumber string
	)
	err := s.tx.WithTx(ctx, func(ctx context.Context) error {
		// ล็อกห้องไว้ตลอด transaction — คำขอที่มาพร้อมกันจะรอตรงนี้
		rm, err := s.rooms.LockForBooking(ctx, in.RoomID)
		if err != nil {
			return err
		}
		if !rm.IsActive {
			return httpx.ErrNotFound
		}
		if rm.StayType != stayType {
			return httpx.ValidationFailed(map[string]string{
				"stay_type": "ห้องนี้ไม่ได้เปิดให้จองแบบที่เลือก",
			})
		}

		available, err := s.rooms.IsAvailable(ctx, rm.ID, checkIn, checkOut)
		if err != nil {
			return err
		}
		if !available {
			return errRoomTaken
		}

		contractFee, err := s.branches.ContractFee(ctx, rm.BranchID)
		if err != nil {
			return err
		}
		roomNumber = rm.RoomNumber

		created, err = s.repo.Create(ctx, CreateParams{
			UserID: identity.UserID, BranchID: rm.BranchID, RoomID: rm.ID, StayType: stayType,
			GuestFirstName: firstName, GuestLastName: lastName, GuestPhone: phone,
			EmergencyPhone: emergencyPhone, EmergencyRelation: in.EmergencyRelation,
			CheckInDate: checkIn, CheckOutDate: checkOut, Nights: nights,
			MoveInDate: moveIn, ContractDate: contractDate,
			TotalAmount: computeTotal(stayType, rm.Price, nights, contractFee),
		})
		return access.MapErr(err)
	})
	if err != nil {
		return nil, err
	}

	created.RoomNumber = roomNumber
	s.record(ctx, identity, created.BranchID, "booking.create", created.ID.String(),
		detailOf(created, map[string]any{"total_amount": created.TotalAmount}), ip)
	s.notifier.Notify(ctx, identity.UserID,
		"สร้างรายการจองสำเร็จ",
		"รายการจอง "+created.Code+" รอการแจ้งชำระเงิน",
		"/bookings/"+created.ID.String())

	return created, nil
}

// computeTotal:
//   - รายวัน  : ราคาห้อง × จำนวนคืน
//   - รายเดือน: เก็บเฉพาะค่ายืนยันการทำสัญญาตอนจอง ค่าเช่าเก็บวันทำสัญญา
func computeTotal(stayType types.StayType, roomPrice float64, nights *int, contractFee float64) float64 {
	if stayType == types.StayDaily && nights != nil {
		return roomPrice * float64(*nights)
	}
	return contractFee
}

// ---------------------------------------------------------------- member

func (s *Service) ListMine(ctx context.Context, identity middleware.Identity, status *BookingStatus, stayType *types.StayType, limit, offset int) ([]Booking, int, error) {
	userID := identity.UserID
	bookings, total, err := s.repo.List(ctx, ListParams{
		UserID: &userID, Status: status, StayType: stayType, Limit: limit, Offset: offset,
	})
	if err != nil {
		return nil, 0, access.MapErr(err)
	}
	s.attachLatestPayments(ctx, bookings)
	return bookings, total, nil
}

// Get บังคับสิทธิ์: สมาชิกเห็นเฉพาะของตัวเอง, แอดมินเห็นเฉพาะสาขาตัวเอง
func (s *Service) Get(ctx context.Context, identity middleware.Identity, id types.BookingID) (*Booking, error) {
	b, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := canAccess(identity, b); err != nil {
		return nil, err
	}
	if p, err := s.repo.LatestPayment(ctx, b.ID); err == nil {
		b.LatestPayment = p
	}
	return b, nil
}

func canAccess(identity middleware.Identity, b *Booking) error {
	switch identity.Role {
	case types.RoleSuperAdmin:
		return nil
	case types.RoleAdmin:
		if identity.HasBranch(b.BranchID) {
			return nil
		}
		return httpx.ErrForbidden
	default:
		if identity.UserID == b.UserID {
			return nil
		}
		// ตอบ 404 แทน 403 เพื่อไม่ให้รู้ว่ารหัสจองนี้มีอยู่จริง
		return httpx.ErrNotFound
	}
}

type SubmitPaymentInput struct {
	Amount        float64
	TransferredAt time.Time
	Slip          *storage.Image
	Note          string
}

// SlipPath คือช่องทางที่ตรวจสิทธิ์สำหรับเปิดสลิป (AC-17) · payments.slip_url = PUBLIC_BASE_URL + SlipPath
func SlipPath(bookingID types.BookingID, paymentID types.PaymentID) string {
	return "/api/v1/bookings/" + bookingID.String() + "/payments/" + paymentID.String() + "/slip"
}

// Slip เปิดสลิปของการแจ้งชำระหนึ่งครั้ง: เจ้าของใบจอง แอดมินสาขาเดียวกัน หรือ super admin
//
// คนอื่นทุกกรณีได้ 404 เหมือนกัน (รวมแอดมินต่างสาขา) ไม่ให้ใช้ยืนยันว่ารหัสจองหรือรหัสชำระมีจริง
// รหัสชำระที่ไม่ได้เป็นของใบจองนี้ก็ได้ 404 เช่นกัน
func (s *Service) Slip(ctx context.Context, identity middleware.Identity, bookingID types.BookingID, paymentID types.PaymentID) (*storage.Image, error) {
	b, err := s.repo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := canAccess(identity, b); err != nil {
		return nil, hideCrossBranch(err)
	}
	img, err := s.repo.GetSlip(ctx, b.ID, paymentID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	return img, nil
}

// SubmitPayment รับสลิปจากสมาชิก แล้วเปลี่ยนสถานะการจองเป็น "รอตรวจสอบ"
func (s *Service) SubmitPayment(ctx context.Context, identity middleware.Identity, bookingID types.BookingID, in SubmitPaymentInput, ip string) (*Booking, error) {
	b, err := s.repo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if b.UserID != identity.UserID {
		return nil, httpx.ErrNotFound
	}
	if b.Status != BookingPendingPayment {
		return nil, errPaymentNotAllowed
	}

	v := validate.New()
	v.Positive("amount", in.Amount)
	v.Check(!in.TransferredAt.IsZero(), "transferred_at", "กรุณาระบุวันและเวลาที่โอน")
	v.Check(!in.TransferredAt.After(time.Now().Add(5*time.Minute)), "transferred_at", "วันเวลาที่โอนต้องไม่เป็นอนาคต")
	v.Check(in.Slip != nil && len(in.Slip.Data) > 0, "slip", "กรุณาแนบหลักฐานการโอนเงิน")
	if err := v.Err(); err != nil {
		return nil, err
	}

	// สลิปถูกเขียนลงฐานข้อมูลในธุรกรรมเดียวกับแถว payments หลังตรวจใบจองผ่านแล้วเท่านั้น
	// คำขอที่ถูกปฏิเสธหรือธุรกรรมที่ล้มจึงไม่ทิ้งสลิปกำพร้าไว้ (AC-9)
	var updated *Booking
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		p, err := s.repo.CreatePayment(ctx, CreatePaymentParams{
			BookingID:     b.ID,
			Amount:        in.Amount,
			TransferredAt: in.TransferredAt,
			Note:          in.Note,
		})
		if err != nil {
			return access.MapErr(err)
		}
		if err := s.repo.SaveSlip(ctx, p.ID, in.Slip, s.baseURL+SlipPath(b.ID, p.ID)); err != nil {
			return access.MapErr(err)
		}
		updated, err = s.repo.UpdateStatus(ctx, b.ID, nil, BookingAwaitingReview, nil)
		return access.MapErr(err)
	})
	if err != nil {
		return nil, err
	}

	// เติมสลิปที่เพิ่งบันทึกกลับไปด้วย ให้ response มีรูปร่างเดียวกับ GET /bookings/{id}
	// ฝั่งหน้าเว็บจะได้แสดงยืนยันได้ทันทีโดยไม่ต้องยิงซ้ำ
	if p, err := s.repo.LatestPayment(ctx, updated.ID); err == nil {
		updated.LatestPayment = p
	}

	s.record(ctx, identity, b.BranchID, "booking.submit_payment", b.ID.String(),
		detailOf(b, map[string]any{"amount": in.Amount, "changes": statusChange(b.Status, updated.Status)}), ip)
	s.notifier.Notify(ctx, identity.UserID,
		"ส่งหลักฐานการชำระเงินแล้ว",
		"รายการจอง "+b.Code+" อยู่ระหว่างรอผู้ดูแลระบบตรวจสอบ",
		"/bookings/"+b.ID.String())

	return updated, nil
}

func (s *Service) Cancel(ctx context.Context, identity middleware.Identity, bookingID types.BookingID, ip string) (*Booking, error) {
	b, err := s.repo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := canAccess(identity, b); err != nil {
		return nil, err
	}
	// สมาชิกยกเลิกได้เฉพาะก่อนได้รับอนุมัติ หลังจากนั้นต้องให้แอดมินจัดการ
	if identity.Role == types.RoleMember && b.Status != BookingPendingPayment {
		return nil, errCancelNeedsAdmin
	}

	// ยกเลิกใบที่ถือห้องอยู่แล้วห้องต้องกลับมาปล่อยเช่าได้
	// ทั้งสองขั้นอยู่ใน transaction เดียวกัน ถ้าคืนห้องพลาดก็ไม่ยกเลิกการจองด้วย
	var updated *Booking
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		var err error
		updated, err = s.repo.UpdateStatus(ctx, b.ID, nil, BookingCancelled, nil)
		if err != nil {
			return access.MapErr(err)
		}
		if b.StayType == types.StayMonthly {
			return s.rooms.ReleaseIfIdle(ctx, b.RoomID, b.BranchID)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	s.record(ctx, identity, b.BranchID, "booking.cancel", b.ID.String(),
		detailOf(b, map[string]any{"changes": statusChange(b.Status, updated.Status)}), ip)
	s.notifier.Notify(ctx, b.UserID, "รายการจองถูกยกเลิก",
		"รายการจอง "+b.Code+" ถูกยกเลิกแล้ว", "/bookings/"+b.ID.String())

	return updated, nil
}

// ---------------------------------------------------------------- admin

func (s *Service) ListForAdmin(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, status *BookingStatus, stayType *types.StayType, search string, limit, offset int) ([]Booking, int, error) {
	scoped, err := access.Branch(identity, branchID)
	if err != nil {
		return nil, 0, err
	}
	bookings, total, err := s.repo.List(ctx, ListParams{
		BranchID: scoped, Status: status, StayType: stayType, Search: search,
		Limit: limit, Offset: offset,
	})
	if err != nil {
		return nil, 0, access.MapErr(err)
	}
	s.attachLatestPayments(ctx, bookings)
	return bookings, total, nil
}

// Review คือปุ่มอนุมัติ/ปฏิเสธหลังตรวจสลิป
// อนุมัติแล้วห้องรายเดือนจะถูกตั้งเป็น "มีผู้เช่า" อัตโนมัติภายใน transaction เดียวกัน
func (s *Service) Review(ctx context.Context, identity middleware.Identity, bookingID types.BookingID, approve bool, reason string, ip string) (*Booking, error) {
	b, err := s.repo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	branchID, err := access.RequireBranch(identity, &b.BranchID)
	if err != nil {
		// ใบจองเป็นทรัพยากรรายชิ้น แอดมินสาขาอื่นต้องได้ 404 ไม่ใช่ 403
		// เพื่อไม่ให้ยืนยันว่ารหัสการจองนั้นมีอยู่จริง (AC-4, AC-10)
		return nil, hideCrossBranch(err)
	}
	if b.Status != BookingAwaitingReview {
		return nil, errNotAwaitingReview
	}
	if !approve && reason == "" {
		return nil, httpx.ValidationFailed(map[string]string{
			"reason": "กรุณาระบุเหตุผลที่ปฏิเสธ เพื่อแจ้งกลับไปยังสมาชิก",
		})
	}

	// ปฏิเสธแล้วใบกลับไปรอชำระเงินใหม่ ไม่ใช่จบที่สถานะ "ถูกปฏิเสธ"
	// ห้องจึงยังถูกล็อกไว้กับใบนี้ สมาชิกแนบสลิปใหม่ได้โดยไม่มีใครแทรกเข้ามาจองตัดหน้า (AC-8, AC-10)
	// ส่วนเหตุผลที่ปฏิเสธถูกเก็บไว้ที่แถว payment ของครั้งนั้น
	newStatus, paymentStatus := BookingPendingPayment, PaymentRejected
	if approve {
		newStatus, paymentStatus = BookingApproved, PaymentApproved
	}

	var updated *Booking
	err = s.tx.WithTx(ctx, func(ctx context.Context) error {
		if err := s.repo.ReviewPayment(ctx, b.ID, identity.UserID, paymentStatus, reason); err != nil {
			return access.MapErr(err)
		}

		reviewer := identity.UserID
		var err error
		updated, err = s.repo.UpdateStatus(ctx, b.ID, &branchID, newStatus, &reviewer)
		if err != nil {
			return access.MapErr(err)
		}

		if approve && b.StayType == types.StayMonthly {
			return s.rooms.MarkOccupied(ctx, b.RoomID, branchID)
		}
		return nil
	})
	if err != nil {
		return nil, err
	}

	action, title, body := "booking.reject", "การจองถูกปฏิเสธ", "รายการจอง "+b.Code+" ถูกปฏิเสธ: "+reason
	extra := map[string]any{"reason": reason, "changes": statusChange(b.Status, updated.Status)}
	if approve {
		action, title, body = "booking.approve", "การจองได้รับการอนุมัติ", "รายการจอง "+b.Code+" ได้รับการอนุมัติเรียบร้อยแล้ว"
		delete(extra, "reason")
	}
	s.record(ctx, identity, b.BranchID, action, b.ID.String(), detailOf(b, extra), ip)
	s.notifier.Notify(ctx, b.UserID, title, body, "/bookings/"+b.ID.String())

	return updated, nil
}

type AppointmentInput struct {
	AppointmentAt time.Time
	Note          string
}

// SetAppointment กำหนดวันนัดหมายทำสัญญาสำหรับการจองรายเดือน
func (s *Service) SetAppointment(ctx context.Context, identity middleware.Identity, bookingID types.BookingID, in AppointmentInput, ip string) (*Booking, error) {
	b, err := s.repo.GetByID(ctx, bookingID)
	if err != nil {
		return nil, access.MapErr(err)
	}
	branchID, err := access.RequireBranch(identity, &b.BranchID)
	if err != nil {
		return nil, err
	}
	if b.StayType != types.StayMonthly {
		return nil, httpx.BadRequest("วันนัดหมายทำสัญญาใช้ได้เฉพาะการจองรายเดือน")
	}

	v := validate.New()
	v.Check(!in.AppointmentAt.IsZero(), "appointment_at", "กรุณาระบุวันและเวลานัดหมาย")
	v.Check(in.AppointmentAt.After(time.Now()), "appointment_at", "วันนัดหมายต้องเป็นวันในอนาคต")
	if err := v.Err(); err != nil {
		return nil, err
	}

	updated, err := s.repo.SetAppointment(ctx, b.ID, branchID, in.AppointmentAt, in.Note)
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, b.BranchID, "booking.set_appointment", b.ID.String(), detailOf(b, map[string]any{
		"appointment_at": in.AppointmentAt,
		"note":           in.Note,
		"changes": audit.Changes(
			map[string]any{"appointment_at": b.AppointmentAt, "note": b.AppointmentNote},
			map[string]any{"appointment_at": updated.AppointmentAt, "note": updated.AppointmentNote}),
	}), ip)
	s.notifier.Notify(ctx, b.UserID, "นัดหมายทำสัญญา",
		"รายการจอง "+b.Code+" นัดทำสัญญาวันที่ "+in.AppointmentAt.Format("02-01-2006 15:04"),
		"/bookings/"+b.ID.String())

	return updated, nil
}

// ListByMember ให้แอดมินดูประวัติการจองของสมาชิกรายคน
func (s *Service) ListByMember(ctx context.Context, identity middleware.Identity, memberID types.UserID, limit, offset int) ([]Booking, int, error) {
	scoped, err := access.Branch(identity, nil)
	if err != nil {
		return nil, 0, err
	}
	bookings, total, err := s.repo.List(ctx, ListParams{
		UserID: &memberID, BranchID: scoped, Limit: limit, Offset: offset,
	})
	if err != nil {
		return nil, 0, access.MapErr(err)
	}
	s.attachLatestPayments(ctx, bookings)
	return bookings, total, nil
}

// Recent ใช้บนแดชบอร์ด (เรียกโดย module reporting)
func (s *Service) Recent(ctx context.Context, branchID *types.BranchID, limit int) ([]Booking, error) {
	items, err := s.repo.RecentByBranch(ctx, branchID, limit)
	return items, access.MapErr(err)
}

// ---------------------------------------------------------------- helpers

// attachLatestPayments เติมสลิปล่าสุดให้แต่ละรายการ เพื่อให้ตารางแสดงปุ่ม "ดูสลิป" ได้
func (s *Service) attachLatestPayments(ctx context.Context, bookings []Booking) {
	for i := range bookings {
		if bookings[i].Status == BookingPendingPayment {
			continue
		}
		if p, err := s.repo.LatestPayment(ctx, bookings[i].ID); err == nil {
			bookings[i].LatestPayment = p
		}
	}
}

// detailOf คือป้ายที่ทุกบันทึกของการจองต้องมี อ่านรู้เรื่องโดยไม่ต้องเปิดใบจองดู (AC-13)
// extra ทับ key เดิมได้
func detailOf(b *Booking, extra map[string]any) map[string]any {
	d := map[string]any{"code": b.Code, "stay_type": string(b.StayType), "room_number": b.RoomNumber}
	maps.Copy(d, extra)
	return d
}

func statusChange(from, to BookingStatus) map[string]any {
	return map[string]any{"status": map[string]any{"from": string(from), "to": string(to)}}
}

// record ผูก log กับสาขาของใบจองที่ถูกกระทำ ไม่ใช่สาขาของผู้กระทำ
//
// สำคัญเป็นพิเศษที่นี่ เพราะสมาชิกเป็นคนสร้างใบจองเอง และสมาชิกไม่มีสาขาผูกอยู่เลย
// ถ้ายังใช้สาขาของผู้กระทำ log ของ booking.create ทุกใบจะมี branch_id เป็น null
// แล้วหายไปจากหน้าประวัติการใช้งานทันทีที่ผู้ดูแลกรองตามสาขา
func (s *Service) record(ctx context.Context, identity middleware.Identity, branchID types.BranchID,
	action, entityID string, detail map[string]any, ip string) {
	actorID := identity.UserID
	s.audit.Record(ctx, audit.Entry{
		ActorID: &actorID, ActorRole: identity.Role, ActorName: identity.Name,
		BranchID: &branchID, Action: action,
		EntityType: "booking", EntityID: entityID, Detail: detail, IPAddress: ip,
	})
}

func parseDate(v *validate.Validator, field, raw string, required bool) *time.Time {
	if raw == "" {
		if required {
			v.Check(false, field, "กรุณาเลือกวันที่")
		}
		return nil
	}
	t, err := time.Parse("2006-01-02", raw)
	if err != nil {
		v.Check(false, field, "รูปแบบวันที่ต้องเป็น YYYY-MM-DD")
		return nil
	}
	return &t
}
