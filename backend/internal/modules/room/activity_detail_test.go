// เทสรายละเอียดของ activity log ฝั่งห้องพัก (AC-13)
//
// checklist เทียบกับตาราง key ใน backend/docs/05-reporting/002-activity-log/spec.md
//
//	room.create        room_number stay_type price status                 -> TestRoomActivityDetail/create
//	room.update        changes เฉพาะฟิลด์ที่เปลี่ยน ส่งค่าเดิมซ้ำไม่มีใน changes -> TestRoomActivityDetail/update
//	room.update_status status + changes.status                             -> TestRoomActivityDetail/update_status
//	room.update_image  changes.image_url                                   -> TestRoomActivityDetail/update_image
//	room.add_image     room_image_id image_url                             -> TestRoomActivityDetail/add_image
//	room.delete_image  room_number room_image_id                           -> TestRoomActivityDetail/delete_image
//	room.delete        room_number แม้ห้องถูกลบไปแล้ว                        -> TestRoomActivityDetail/delete
package room_test

import (
	"bytes"
	"encoding/json"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"testing"

	"backend/internal/testsupport"
)

func TestRoomActivityDetail(t *testing.T) {
	t.Parallel()
	e := newEnv(t)
	pool := e.app.Pool
	token := e.adminToken(t)

	rec := e.do(t, http.MethodPost, "/api/v1/admin/rooms",
		`{"room_number":"A101","floor":1,"stay_type":"monthly","price":3500,"description":"เดิม"}`, token)
	if rec.Code != http.StatusCreated {
		t.Fatalf("สร้างห้อง status = %d (body=%s)", rec.Code, rec.Body.String())
	}
	var created struct {
		Data struct {
			ID string `json:"id"`
		} `json:"data"`
	}
	if err := json.Unmarshal(rec.Body.Bytes(), &created); err != nil {
		t.Fatalf("อ่าน response ไม่ได้: %v", err)
	}
	roomPath := "/api/v1/admin/rooms/" + created.Data.ID

	t.Run("create", func(t *testing.T) {
		a := testsupport.LastActivity(t, pool, "room.create")
		testsupport.RequireDetail(t, "room.create", a.Detail, "room_number", "stay_type", "price", "status")
	})

	t.Run("update", func(t *testing.T) {
		// ส่งทุกฟิลด์เดิม เปลี่ยนแค่ราคาและคำอธิบาย
		rec := e.do(t, http.MethodPut, roomPath,
			`{"room_number":"A101","floor":1,"stay_type":"monthly","price":3900,"description":"ใหม่"}`, token)
		if rec.Code != http.StatusOK {
			t.Fatalf("แก้ห้อง status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.update")
		testsupport.RequireDetail(t, "room.update", a.Detail, "room_number")

		from, to, ok := testsupport.Change(a.Detail, "price")
		if !ok || from != 3500.0 || to != 3900.0 {
			t.Errorf("changes.price = %v → %v (ok=%v) ต้องการ 3500 → 3900", from, to, ok)
		}
		if from, to, ok := testsupport.Change(a.Detail, "description"); !ok || from != "เดิม" || to != "ใหม่" {
			t.Errorf("changes.description = %v → %v (ok=%v) ต้องการ เดิม → ใหม่", from, to, ok)
		}
		for _, same := range []string{"room_number", "floor", "stay_type"} {
			if _, _, ok := testsupport.Change(a.Detail, same); ok {
				t.Errorf("ฟิลด์ %s ไม่ได้เปลี่ยน ต้องไม่อยู่ใน changes", same)
			}
		}
	})

	t.Run("update_status", func(t *testing.T) {
		rec := e.do(t, http.MethodPatch, roomPath+"/status", `{"status":"maintenance"}`, token)
		if rec.Code != http.StatusOK {
			t.Fatalf("เปลี่ยนสถานะ status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.update_status")
		testsupport.RequireDetail(t, "room.update_status", a.Detail, "room_number", "status")
		if from, to, ok := testsupport.Change(a.Detail, "status"); !ok || from != "available" || to != "maintenance" {
			t.Errorf("changes.status = %v → %v (ok=%v) ต้องการ available → maintenance", from, to, ok)
		}
	})

	t.Run("update_image", func(t *testing.T) {
		rec := uploadJPEG(t, e, roomPath+"/image", token)
		if rec.Code != http.StatusOK {
			t.Fatalf("อัปโหลดรูปปก status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.update_image")
		testsupport.RequireDetail(t, "room.update_image", a.Detail, "room_number")
		if from, to, ok := testsupport.Change(a.Detail, "image_url"); !ok || from != "" || to == "" {
			t.Errorf("changes.image_url = %v → %v (ok=%v) ต้องการ \"\" → URL ใหม่", from, to, ok)
		}
	})

	var imageID string
	t.Run("add_image", func(t *testing.T) {
		rec := e.do(t, http.MethodPost, roomPath+"/images",
			`{"image_url":"https://example.com/room-a101.jpg","sort_order":1}`, token)
		if rec.Code != http.StatusCreated {
			t.Fatalf("เพิ่มรูป status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.add_image")
		testsupport.RequireDetail(t, "room.add_image", a.Detail, "room_number", "room_image_id", "image_url")
		imageID, _ = a.Detail["room_image_id"].(string)
	})

	t.Run("delete_image", func(t *testing.T) {
		rec := e.do(t, http.MethodDelete, roomPath+"/images/"+imageID, "", token)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("ลบรูป status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.delete_image")
		testsupport.RequireDetail(t, "room.delete_image", a.Detail, "room_number", "room_image_id")
	})

	t.Run("delete", func(t *testing.T) {
		rec := e.do(t, http.MethodDelete, roomPath, "", token)
		if rec.Code != http.StatusNoContent {
			t.Fatalf("ลบห้อง status = %d (body=%s)", rec.Code, rec.Body.String())
		}
		a := testsupport.LastActivity(t, pool, "room.delete")
		if a.Detail["room_number"] != "A101" {
			t.Errorf("room.delete ต้องเก็บเลขห้อง A101 แต่ได้ %v", a.Detail)
		}
	})
}

// uploadJPEG ส่งไฟล์ JPEG ปลอม (ไบต์นำถูกต้อง) เข้า endpoint อัปโหลดแบบ multipart ช่อง image
func uploadJPEG(t *testing.T, e env, path, token string) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	w := multipart.NewWriter(&buf)
	part, err := w.CreateFormFile("image", "cover.jpg")
	if err != nil {
		t.Fatalf("สร้าง multipart ไม่สำเร็จ: %v", err)
	}
	if _, err := part.Write(append([]byte{0xFF, 0xD8, 0xFF, 0xE0}, bytes.Repeat([]byte{0x00}, 256)...)); err != nil {
		t.Fatalf("เขียนไฟล์ทดสอบไม่สำเร็จ: %v", err)
	}
	_ = w.Close()

	req := httptest.NewRequest(http.MethodPost, path, &buf)
	req.Header.Set("Content-Type", w.FormDataContentType())
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()
	e.app.Handler.ServeHTTP(rec, req)
	return rec
}
