// Package audit เขียน activity log
//
// อยู่ใน shared เพราะเป็นเรื่องที่ตัดขวางทุก module — ทุก module ต้องบันทึก log ได้
// ถ้าให้ recorder ไปอยู่ใน module reporting จะเกิด import cycle ทันที
// เพราะ reporting ต้อง import room กับ booking เพื่อสร้างแดชบอร์ด
//
// ฝั่ง "อ่าน" log อยู่ที่ modules/reporting/repository.go ซึ่งเป็นเรื่องของการแสดงผล
package audit

import (
	"context"
	"reflect"
	"time"

	"backend/internal/database"
	"backend/internal/middleware"
	"backend/internal/shared/types"
)

// Log คือหนึ่งบรรทัดในหน้า "ประวัติการใช้งาน"
type Log struct {
	ID      types.ActivityLogID `json:"id"`
	ActorID *types.UserID       `json:"actor_id,omitempty"`
	// ActorRole เป็น null เฉพาะ auth.login_failed ด้วยอีเมลที่ไม่มีในระบบ (DB บังคับ)
	ActorRole  *types.Role     `json:"actor_role"`
	ActorName  string          `json:"actor_name"`
	BranchID   *types.BranchID `json:"branch_id,omitempty"`
	BranchName string          `json:"branch_name,omitempty"`
	Action     string          `json:"action"`
	EntityType string          `json:"entity_type"`
	EntityID   string          `json:"entity_id"`
	Detail     map[string]any  `json:"detail"`
	IPAddress  string          `json:"ip_address"`
	UserAgent  string          `json:"user_agent"`
	RequestID  string          `json:"request_id"`
	CreatedAt  time.Time       `json:"created_at"`
}

// Entry คือรายการที่จะบันทึก
//
// UserAgent / RequestID ไม่ต้องใส่เอง Record อ่านจาก context ของคำขอให้ (middleware.RequestMeta)
type Entry struct {
	ActorID *types.UserID
	// ActorRole ค่าว่าง = ไม่รู้ว่าใคร บันทึกเป็น NULL (ใช้ได้เฉพาะ auth.login_failed)
	ActorRole  types.Role
	ActorName  string
	BranchID   *types.BranchID
	Action     string
	EntityType string
	EntityID   string
	Detail     map[string]any
	IPAddress  string
}

// เพดานความยาวตรงกับ CHECK ใน migration 0010 — ค่ามาจาก header ที่ client เขียนเองได้
const (
	maxUserAgent = 512
	maxRequestID = 128
)

func truncate(s string, n int) string {
	r := []rune(s)
	if len(r) <= n {
		return s
	}
	return string(r[:n])
}

type Recorder struct {
	db *database.TxManager
}

func NewRecorder(db *database.TxManager) *Recorder { return &Recorder{db: db} }

// Record บันทึกแบบ best-effort — ถ้าเขียน log ไม่สำเร็จ ไม่ควรทำให้ธุรกรรมหลัก
// ที่สำเร็จไปแล้วล้มตาม จึงกลืน error ไว้ที่นี่
func (r *Recorder) Record(ctx context.Context, e Entry) {
	if e.Detail == nil {
		e.Detail = map[string]any{}
	}
	var role *types.Role
	if e.ActorRole != "" {
		role = &e.ActorRole
	}
	meta := middleware.RequestMetaFrom(ctx)

	const q = `
		INSERT INTO activity_logs
			(actor_id, actor_role, actor_name, branch_id, action, entity_type, entity_id, detail,
			 ip_address, user_agent, request_id)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`
	_, _ = r.db.Executor(ctx).Exec(ctx, q,
		e.ActorID, role, e.ActorName, e.BranchID,
		e.Action, e.EntityType, e.EntityID, e.Detail, e.IPAddress,
		truncate(meta.UserAgent, maxUserAgent), truncate(meta.ID, maxRequestID))
}

// Changes เทียบค่าก่อนและหลังแก้ คืนเฉพาะฟิลด์ที่ค่าเปลี่ยนจริงในรูป {ฟิลด์: {from, to}}
// ใส่ลง Detail["changes"] ได้ตรง ๆ · ไม่มีอะไรเปลี่ยน = map ว่าง
//
// pointer ถูกถอดเป็นค่าจริงก่อนเทียบ (nil = null) ฟิลด์ *float64 ที่ชี้ค่าเดียวกันจึงไม่นับว่าเปลี่ยน
// ฟิลด์ที่มีแค่ใน after ถือว่า from เป็น null
func Changes(before, after map[string]any) map[string]any {
	out := map[string]any{}
	for field, next := range after {
		prev := deref(before[field])
		next = deref(next)
		if reflect.DeepEqual(prev, next) {
			continue
		}
		out[field] = map[string]any{"from": prev, "to": next}
	}
	return out
}

func deref(v any) any {
	rv := reflect.ValueOf(v)
	for rv.Kind() == reflect.Pointer {
		if rv.IsNil() {
			return nil
		}
		rv = rv.Elem()
	}
	if !rv.IsValid() {
		return nil
	}
	return rv.Interface()
}

// RecordFor เป็นทางลัดที่ใช้บ่อยที่สุด — บันทึกจาก identity ของผู้เรียก API
func (r *Recorder) RecordFor(ctx context.Context, identity middleware.Identity, action, entityType, entityID string, detail map[string]any, ip string) {
	actorID := identity.UserID
	r.Record(ctx, Entry{
		ActorID: &actorID, ActorRole: identity.Role, ActorName: identity.Name,
		BranchID: identity.BranchID, Action: action,
		EntityType: entityType, EntityID: entityID, Detail: detail, IPAddress: ip,
	})
}
