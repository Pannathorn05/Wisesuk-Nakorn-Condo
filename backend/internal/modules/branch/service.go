package branch

import (
	"context"
	"strconv"
	"unicode/utf8"

	"backend/internal/middleware"
	"backend/internal/shared/access"
	"backend/internal/shared/audit"
	"backend/internal/shared/types"
	"backend/internal/validate"
)

type Service struct {
	repo  *Repository
	audit *audit.Recorder
}

func NewService(repo *Repository, rec *audit.Recorder) *Service {
	return &Service{repo: repo, audit: rec}
}

// List ใช้ทั้งหน้า "สาขาในเครือทั้งหมด" และหน้าติดต่อเรา
func (s *Service) List(ctx context.Context, includeInactive bool) ([]Branch, error) {
	branches, err := s.repo.List(ctx, includeInactive)
	if err != nil {
		return nil, access.MapErr(err)
	}
	// เติมรูป/สิ่งอำนวยความสะดวก/สถานที่ใกล้เคียง เพื่อให้หน้ารายการแสดง tag ได้ครบ
	for i := range branches {
		if err := s.repo.LoadRelations(ctx, &branches[i]); err != nil {
			return nil, access.MapErr(err)
		}
	}
	return branches, nil
}

// Get ไม่กรองสาขาที่ปิด — ใช้ฝั่ง admin คืนรายละเอียดหลังแก้ไข
func (s *Service) Get(ctx context.Context, id types.BranchID) (*Branch, error) {
	return s.withRelations(ctx, func() (*Branch, error) { return s.repo.GetByID(ctx, id) })
}

// GetPublic / GetPublicBySlug คือหน้ารายละเอียดสาขาฝั่งสาธารณะ — สาขาที่ปิดใช้งานได้ 404
func (s *Service) GetPublic(ctx context.Context, id types.BranchID) (*Branch, error) {
	return s.withRelations(ctx, func() (*Branch, error) { return s.repo.GetActiveByID(ctx, id) })
}

func (s *Service) GetPublicBySlug(ctx context.Context, slug string) (*Branch, error) {
	return s.withRelations(ctx, func() (*Branch, error) { return s.repo.GetActiveBySlug(ctx, slug) })
}

func (s *Service) withRelations(ctx context.Context, load func() (*Branch, error)) (*Branch, error) {
	b, err := load()
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := s.repo.LoadRelations(ctx, b); err != nil {
		return nil, access.MapErr(err)
	}
	return b, nil
}

// Exists ทำให้ Service ใช้เป็น account.BranchChecker ได้
func (s *Service) Exists(ctx context.Context, id types.BranchID) (bool, error) {
	return s.repo.Exists(ctx, id)
}

// ContractFee คือค่ายืนยันการทำสัญญาที่ module booking ใช้คิดยอดของการจองรายเดือน
func (s *Service) ContractFee(ctx context.Context, branchID types.BranchID) (float64, error) {
	b, err := s.repo.GetByID(ctx, branchID)
	if err != nil {
		return 0, access.MapErr(err)
	}
	return b.ContractFee, nil
}

func (s *Service) ListAmenities(ctx context.Context) ([]Amenity, error) {
	items, err := s.repo.ListAllAmenities(ctx)
	return items, access.MapErr(err)
}

// ---------------------------------------------------------------- admin

type UpdateInput struct {
	Name            string   `json:"name"`
	Tagline         string   `json:"tagline"`
	Description     string   `json:"description"`
	Address         string   `json:"address"`
	Phones          []string `json:"phones"`
	LineID          string   `json:"line_id"`
	Email           string   `json:"email"`
	Latitude        *float64 `json:"latitude"`
	Longitude       *float64 `json:"longitude"`
	MapURL          string   `json:"map_url"`
	BuildingCount   int      `json:"building_count"`
	FloorCount      int      `json:"floor_count"`
	DailyPriceFrom  *float64 `json:"daily_price_from"`
	MonthlyPriceMin *float64 `json:"monthly_price_min"`
	MonthlyPriceMax *float64 `json:"monthly_price_max"`
	WaterRate       float64  `json:"water_rate"`
	ElectricRate    float64  `json:"electric_rate"`
	Deposit         float64  `json:"deposit"`
	AdvancePayment  float64  `json:"advance_payment"`
	ContractFee     float64  `json:"contract_fee"`
	CoverImageURL   *string  `json:"cover_image_url"`
}

func (s *Service) Update(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, in UpdateInput, ip string) (*Branch, error) {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return nil, err
	}

	v := validate.New()
	name := v.Required("name", in.Name)
	v.MaxLen("name", name, 200)
	v.Check(in.BuildingCount > 0, "building_count", "จำนวนอาคารต้องมากกว่า 0")
	v.Check(in.FloorCount > 0, "floor_count", "จำนวนชั้นต้องมากกว่า 0")
	if in.CoverImageURL != nil {
		v.ImageURL("cover_image_url", *in.CoverImageURL, false)
	}
	v.Check(in.WaterRate >= 0, "water_rate", "ค่าน้ำต้องไม่ติดลบ")
	v.Check(in.ElectricRate >= 0, "electric_rate", "ค่าไฟต้องไม่ติดลบ")
	if in.MonthlyPriceMin != nil && in.MonthlyPriceMax != nil {
		v.Check(*in.MonthlyPriceMin <= *in.MonthlyPriceMax,
			"monthly_price_max", "ราคาสูงสุดต้องไม่น้อยกว่าราคาต่ำสุด")
	}
	if err := v.Err(); err != nil {
		return nil, err
	}

	before, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := s.repo.Update(ctx, id, UpdateParams{
		Name: name, Tagline: in.Tagline, Description: in.Description, Address: in.Address,
		Phones: in.Phones, LineID: in.LineID, Email: in.Email,
		Latitude: in.Latitude, Longitude: in.Longitude, MapURL: in.MapURL,
		BuildingCount: in.BuildingCount, FloorCount: in.FloorCount,
		DailyPriceFrom: in.DailyPriceFrom, MonthlyPriceMin: in.MonthlyPriceMin, MonthlyPriceMax: in.MonthlyPriceMax,
		WaterRate: in.WaterRate, ElectricRate: in.ElectricRate, Deposit: in.Deposit,
		AdvancePayment: in.AdvancePayment, ContractFee: in.ContractFee,
		CoverImageURL: in.CoverImageURL,
	}); err != nil {
		return nil, access.MapErr(err)
	}

	after, err := s.Get(ctx, id)
	if err != nil {
		return nil, err
	}
	s.record(ctx, identity, id, "branch.update", "branch", id.String(), map[string]any{
		"name":    name,
		"changes": audit.Changes(branchFields(before), branchFields(after)),
	}, ip)
	return after, nil
}

// branchFields คือฟิลด์ของสาขาที่เทียบใน detail.changes
func branchFields(b *Branch) map[string]any {
	return map[string]any{
		"name": b.Name, "tagline": b.Tagline, "description": b.Description, "address": b.Address,
		"phones": b.Phones, "line_id": b.LineID, "email": b.Email,
		"latitude": b.Latitude, "longitude": b.Longitude, "map_url": b.MapURL,
		"building_count": b.BuildingCount, "floor_count": b.FloorCount,
		"daily_price_from": b.DailyPriceFrom, "monthly_price_min": b.MonthlyPriceMin, "monthly_price_max": b.MonthlyPriceMax,
		"water_rate": b.WaterRate, "electric_rate": b.ElectricRate, "deposit": b.Deposit,
		"advance_payment": b.AdvancePayment, "contract_fee": b.ContractFee, "cover_image_url": b.CoverImageURL,
	}
}

func amenityIDs(items []Amenity) []string {
	out := make([]string, 0, len(items))
	for _, a := range items {
		out = append(out, a.ID.String())
	}
	return out
}

func placeNames(items []NearbyPlace) []string {
	out := make([]string, 0, len(items))
	for _, p := range items {
		out = append(out, p.Name)
	}
	return out
}

func (s *Service) SetAmenities(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, ids []types.AmenityID, ip string) ([]Amenity, error) {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return nil, err
	}
	before, err := s.repo.ListAmenities(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := s.repo.SetAmenities(ctx, id, ids); err != nil {
		return nil, access.MapErr(err)
	}
	items, err := s.repo.ListAmenities(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, id, "branch.set_amenities", "branch", id.String(), map[string]any{
		"amenity_ids": amenityIDs(items),
		"changes": audit.Changes(
			map[string]any{"amenity_ids": amenityIDs(before)}, map[string]any{"amenity_ids": amenityIDs(items)}),
	}, ip)
	return items, nil
}

func (s *Service) ReplaceNearby(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, items []NearbyInput, ip string) ([]NearbyPlace, error) {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return nil, err
	}

	v := validate.New()
	for i, it := range items {
		if it.Name == "" {
			v.Check(false, "items", "รายการที่ "+strconv.Itoa(i+1)+" ยังไม่ได้กรอกชื่อสถานที่")
			break
		}
	}
	if err := v.Err(); err != nil {
		return nil, err
	}

	before, err := s.repo.ListNearby(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := s.repo.ReplaceNearby(ctx, id, items); err != nil {
		return nil, access.MapErr(err)
	}
	places, err := s.repo.ListNearby(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}

	s.record(ctx, identity, id, "branch.update_nearby", "branch", id.String(), map[string]any{
		"count": len(items),
		"changes": audit.Changes(
			map[string]any{"places": placeNames(before)}, map[string]any{"places": placeNames(places)}),
	}, ip)
	return places, nil
}

// SetCoverImage ใช้กับปุ่มเปลี่ยนรูปปกสาขา ซึ่งอัปโหลดรูปอย่างเดียวไม่ได้แก้ฟิลด์อื่น
func (s *Service) SetCoverImage(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, url, ip string) (*Branch, error) {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return nil, err
	}
	v := validate.New()
	url = v.ImageURL("cover_image_url", url, true)
	if err := v.Err(); err != nil {
		return nil, err
	}

	before, err := s.repo.GetByID(ctx, id)
	if err != nil {
		return nil, access.MapErr(err)
	}
	if err := s.repo.UpdateCoverImage(ctx, id, url); err != nil {
		return nil, access.MapErr(err)
	}
	s.record(ctx, identity, id, "branch.update_cover", "branch", id.String(), map[string]any{
		"changes": audit.Changes(
			map[string]any{"cover_image_url": before.CoverImageURL}, map[string]any{"cover_image_url": url}),
	}, ip)
	return s.Get(ctx, id)
}

func (s *Service) AddImage(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, url, caption string, sortOrder int, ip string) (*BranchImage, error) {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return nil, err
	}
	v := validate.New()
	url = v.ImageURL("image_url", url, true)
	v.MaxLen("caption", caption, 200)
	// ฟิลด์ข้อความใน multipart ไม่ได้ผ่าน decoder ของ JSON จึงยังเป็นไบต์ดิบ
	// ถ้าไม่ใช่ UTF-8 (เช่น client ส่งมาเป็น CP874) ต้องบอกให้รู้ ไม่ใช่ปล่อยให้ INSERT พังเป็น 500
	v.Check(utf8.ValidString(caption), "caption", "คำบรรยายต้องเป็นข้อความ UTF-8")
	if err := v.Err(); err != nil {
		return nil, err
	}

	img, err := s.repo.AddImage(ctx, id, url, caption, sortOrder)
	if err != nil {
		return nil, access.MapErr(err)
	}
	s.record(ctx, identity, id, "branch.add_image", "branch_image", img.ID.String(),
		map[string]any{"image_url": img.ImageURL, "caption": img.Caption}, ip)
	return img, nil
}

func (s *Service) DeleteImage(ctx context.Context, identity middleware.Identity, branchID *types.BranchID, imageID types.BranchImageID, ip string) error {
	id, err := access.RequireBranch(identity, branchID)
	if err != nil {
		return err
	}
	// จำ URL ไว้ก่อนลบ หลังลบแล้ว log จะบอกได้แค่รหัสรูปที่ไม่มีอยู่แล้ว
	var url string
	if images, err := s.repo.ListImages(ctx, id); err == nil {
		for _, img := range images {
			if img.ID == imageID {
				url = img.ImageURL
			}
		}
	}
	if err := s.repo.DeleteImage(ctx, id, imageID); err != nil {
		return access.MapErr(err)
	}
	s.record(ctx, identity, id, "branch.delete_image", "branch_image", imageID.String(),
		map[string]any{"image_url": url}, ip)
	return nil
}

// record บันทึก activity log โดยผูกกับ "สาขาที่ถูกกระทำ" ไม่ใช่สาขาของผู้กระทำ
//
// ต่างกันจริงตั้งแต่ผู้ดูแลหนึ่งคนดูแลได้หลายสาขา — ถ้าผูกกับผู้กระทำ จะบอกไม่ได้ว่า
// การแก้ครั้งนี้ลงที่สาขาไหน แล้วตัวกรองสาขาในหน้าประวัติการใช้งานก็ใช้ไม่ได้
func (s *Service) record(ctx context.Context, identity middleware.Identity, branchID types.BranchID,
	action, entityType, entityID string, detail map[string]any, ip string) {
	actorID := identity.UserID
	s.audit.Record(ctx, audit.Entry{
		ActorID: &actorID, ActorRole: identity.Role, ActorName: identity.Name,
		BranchID: &branchID, Action: action,
		EntityType: entityType, EntityID: entityID, Detail: detail, IPAddress: ip,
	})
}
