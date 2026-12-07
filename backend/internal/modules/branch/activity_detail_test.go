// เทสรายละเอียดของ activity log ฝั่งสาขา (AC-13)
//
// checklist เทียบกับตาราง key ใน backend/docs/05-reporting/002-activity-log/spec.md
//
//	branch.update         name + changes เฉพาะฟิลด์ที่เปลี่ยน                 -> TestBranchActivityDetail/update
//	branch.set_amenities  amenity_ids + changes.amenity_ids                  -> TestBranchActivityDetail/set_amenities
//	branch.update_nearby  count + changes.places                             -> TestBranchActivityDetail/update_nearby
//	branch.add_image      image_url caption                                  -> TestBranchActivityDetail/add_image
//	branch.delete_image   image_url ของรูปที่ถูกลบ                            -> TestBranchActivityDetail/delete_image
package branch_test

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"testing"

	"backend/internal/shared/types"
	"backend/internal/testsupport"
)

func TestBranchActivityDetail(t *testing.T) {
	t.Parallel()
	e := newEnv(t)
	pool := e.app.Pool
	token := testsupport.AccessToken(t, pool, e.app.Fixture.AdminAID)

	t.Run("update", func(t *testing.T) {
		rec := e.do(t, http.MethodPut, "/api/v1/admin/branch",
			`{"name":"สาขาทดสอบ A","phones":[],"address":"ถนนใหม่","water_rate":18,"building_count":1,"floor_count":1}`, token)
		if rec.Code != http.StatusOK {
			t.Fatalf("แก้สาขา status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "branch.update")
		testsupport.RequireDetail(t, "branch.update", a.Detail, "name")
		if from, to, ok := testsupport.Change(a.Detail, "address"); !ok || from != "" || to != "ถนนใหม่" {
			t.Errorf("changes.address = %v → %v (ok=%v) ต้องการ \"\" → ถนนใหม่", from, to, ok)
		}
		if _, _, ok := testsupport.Change(a.Detail, "water_rate"); !ok {
			t.Errorf("changes ต้องมี water_rate แต่ได้ %v", a.Detail)
		}
		if _, _, ok := testsupport.Change(a.Detail, "name"); ok {
			t.Error("ชื่อสาขาไม่ได้เปลี่ยน ต้องไม่อยู่ใน changes")
		}
	})

	t.Run("set_amenities", func(t *testing.T) {
		var amenityID types.AmenityID
		if err := pool.QueryRow(context.Background(),
			`INSERT INTO amenities (code, name, icon, sort_order) VALUES ('wifi', 'Wi-Fi', '', 1) RETURNING id`).
			Scan(&amenityID); err != nil {
			t.Fatalf("สร้างสิ่งอำนวยความสะดวกไม่สำเร็จ: %v", err)
		}
		rec := e.do(t, http.MethodPut, "/api/v1/admin/branch/amenities",
			fmt.Sprintf(`{"amenity_ids":[%q]}`, amenityID.String()), token)
		if rec.Code != http.StatusOK {
			t.Fatalf("ตั้งสิ่งอำนวยความสะดวก status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "branch.set_amenities")
		testsupport.RequireDetail(t, "branch.set_amenities", a.Detail, "amenity_ids")
		from, to, ok := testsupport.Change(a.Detail, "amenity_ids")
		if !ok || len(asSlice(from)) != 0 || len(asSlice(to)) != 1 {
			t.Errorf("changes.amenity_ids = %v → %v (ok=%v) ต้องการ [] → [1 รายการ]", from, to, ok)
		}
	})

	t.Run("update_nearby", func(t *testing.T) {
		rec := e.do(t, http.MethodPut, "/api/v1/admin/branch/nearby",
			`{"items":[{"category":"ร้านค้า","name":"7-Eleven","distance":"50 ม."}]}`, token)
		if rec.Code != http.StatusOK {
			t.Fatalf("แก้สถานที่ใกล้เคียง status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "branch.update_nearby")
		testsupport.RequireDetail(t, "branch.update_nearby", a.Detail, "count")
		_, to, ok := testsupport.Change(a.Detail, "places")
		if got := asSlice(to); !ok || len(got) != 1 || got[0] != "7-Eleven" {
			t.Errorf("changes.places.to = %v (ok=%v) ต้องการ [7-Eleven]", to, ok)
		}
	})

	var imageID string
	t.Run("add_image", func(t *testing.T) {
		rec := e.do(t, http.MethodPost, "/api/v1/admin/branch/images",
			`{"image_url":"https://example.com/lobby.jpg","caption":"ล็อบบี้","sort_order":1}`, token)
		if rec.Code != http.StatusCreated {
			t.Fatalf("เพิ่มรูป status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		var body struct {
			Data struct {
				ID string `json:"id"`
			} `json:"data"`
		}
		_ = json.Unmarshal(rec.Body.Bytes(), &body)
		imageID = body.Data.ID
		a := testsupport.LastActivity(t, pool, "branch.add_image")
		testsupport.RequireDetail(t, "branch.add_image", a.Detail, "image_url", "caption")
	})

	t.Run("delete_image", func(t *testing.T) {
		rec := e.do(t, http.MethodDelete, "/api/v1/admin/branch/images/"+imageID, "", token)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("ลบรูป status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "branch.delete_image")
		if a.Detail["image_url"] != "https://example.com/lobby.jpg" {
			t.Errorf("branch.delete_image ต้องเก็บ URL ของรูปที่ลบ แต่ได้ %v", a.Detail)
		}
	})
}

func asSlice(v any) []any {
	s, _ := v.([]any)
	return s
}
