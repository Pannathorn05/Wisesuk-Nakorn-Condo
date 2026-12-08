// เทสกฎของรหัสรีเซ็ตรหัสผ่านที่ฐานข้อมูลบังคับเอง (AC-23, T-20)
//
// ยิง SQL ตรง ไม่ผ่าน service เพื่อยืนยันว่ากฎยังอยู่แม้โค้ดฝั่งโปรแกรมจะพลาด
//
//	หนึ่งบัญชีมีรหัสค้างได้ใบเดียว · ใบที่ใช้แล้วหรือถูกแทนแล้วไม่นับ -> TestPasswordResetDBOneActiveCodePerUser
//	กรอกผิดได้ไม่เกิน 5 · ครบ 5 ต้องถูกยกเลิกแล้ว                    -> TestPasswordResetDBFailedAttemptsLimit
//	ใบหนึ่งจบได้ทางเดียว (ใช้แล้ว หรือ ถูกยกเลิก) · หมดอายุหลังสร้าง   -> TestPasswordResetDBRowShape
//	ตัวนับคำขอต่อ IP เก็บอีเมลที่ไม่มีบัญชีได้                        -> TestPasswordResetRequestsAcceptUnknownEmail
package account_test

import (
	"context"
	"errors"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"backend/internal/shared/types"
	"backend/internal/testsupport"
)

const (
	pgUniqueViolation = "23505"
	pgCheckViolation  = "23514"
)

// insertResetCode ใส่รหัสค้างหนึ่งใบให้ผู้ใช้ คืน id ของแถว
func insertResetCode(t *testing.T, pool *pgxpool.Pool, userID types.UserID) (int64, error) {
	t.Helper()
	var id int64
	err := pool.QueryRow(context.Background(),
		`INSERT INTO password_resets (user_id, code_hash, expires_at)
		 VALUES ($1, 'hash', now() + interval '15 minutes')
		 RETURNING id`, int64(userID)).Scan(&id)
	return id, err
}

func requirePgCode(t *testing.T, err error, code, what string) {
	t.Helper()
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != code {
		t.Fatalf("%s: ต้องถูกฐานข้อมูลปฏิเสธด้วยรหัส %s แต่ได้ %v", what, code, err)
	}
}

func mustExec(t *testing.T, pool *pgxpool.Pool, sql string, args ...any) {
	t.Helper()
	if _, err := pool.Exec(context.Background(), sql, args...); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
}

func TestPasswordResetDBOneActiveCodePerUser(t *testing.T) {
	pool := testsupport.NewDatabase(t)
	f := testsupport.Seed(t, pool)

	first, err := insertResetCode(t, pool, f.MemberID)
	if err != nil {
		t.Fatalf("ใส่รหัสใบแรกไม่สำเร็จ: %v", err)
	}

	_, err = insertResetCode(t, pool, f.MemberID)
	requirePgCode(t, err, pgUniqueViolation, "ใส่รหัสค้างใบที่สองให้บัญชีเดียวกัน")

	// บัญชีอื่นมีรหัสค้างของตัวเองได้
	if _, err := insertResetCode(t, pool, f.SuperAdminID); err != nil {
		t.Fatalf("บัญชีอื่นต้องมีรหัสค้างของตัวเองได้: %v", err)
	}

	// ใบเก่าถูกแทน -> ใส่ใบใหม่ได้
	mustExec(t, pool, `UPDATE password_resets SET invalidated_at = now() WHERE id = $1`, first)
	second, err := insertResetCode(t, pool, f.MemberID)
	if err != nil {
		t.Fatalf("ใบเก่าถูกแทนแล้ว ต้องใส่ใบใหม่ได้: %v", err)
	}

	// ใบที่ใช้แล้วก็ไม่นับเป็นใบค้าง
	mustExec(t, pool, `UPDATE password_resets SET used_at = now() WHERE id = $1`, second)
	if _, err := insertResetCode(t, pool, f.MemberID); err != nil {
		t.Fatalf("ใบเก่าถูกใช้แล้ว ต้องใส่ใบใหม่ได้: %v", err)
	}
}

func TestPasswordResetDBFailedAttemptsLimit(t *testing.T) {
	pool := testsupport.NewDatabase(t)
	f := testsupport.Seed(t, pool)

	id, err := insertResetCode(t, pool, f.MemberID)
	if err != nil {
		t.Fatalf("ใส่รหัสไม่สำเร็จ: %v", err)
	}

	mustExec(t, pool, `UPDATE password_resets SET failed_attempts = 4 WHERE id = $1`, id)

	_, err = pool.Exec(context.Background(),
		`UPDATE password_resets SET failed_attempts = -1 WHERE id = $1`, id)
	requirePgCode(t, err, pgCheckViolation, "failed_attempts ติดลบ")

	// ครบ 5 แต่ยังไม่ถูกยกเลิก -> รหัสที่ผิดครบแล้วยังใช้ได้ ต้องไม่เกิดขึ้น
	_, err = pool.Exec(context.Background(),
		`UPDATE password_resets SET failed_attempts = 5 WHERE id = $1`, id)
	requirePgCode(t, err, pgCheckViolation, "ผิดครบ 5 ครั้งโดยไม่ยกเลิกรหัส")

	mustExec(t, pool,
		`UPDATE password_resets SET failed_attempts = 5, invalidated_at = now() WHERE id = $1`, id)

	_, err = pool.Exec(context.Background(),
		`UPDATE password_resets SET failed_attempts = 6 WHERE id = $1`, id)
	requirePgCode(t, err, pgCheckViolation, "failed_attempts เกิน 5")
}

func TestPasswordResetDBRowShape(t *testing.T) {
	pool := testsupport.NewDatabase(t)
	f := testsupport.Seed(t, pool)

	_, err := pool.Exec(context.Background(),
		`INSERT INTO password_resets (user_id, code_hash, expires_at, created_at)
		 VALUES ($1, 'hash', now() - interval '1 minute', now())`, int64(f.MemberID))
	requirePgCode(t, err, pgCheckViolation, "หมดอายุก่อนเวลาที่สร้าง")

	id, err := insertResetCode(t, pool, f.MemberID)
	if err != nil {
		t.Fatalf("ใส่รหัสไม่สำเร็จ: %v", err)
	}
	_, err = pool.Exec(context.Background(),
		`UPDATE password_resets SET used_at = now(), invalidated_at = now() WHERE id = $1`, id)
	requirePgCode(t, err, pgCheckViolation, "ใบเดียวทั้งใช้แล้วและถูกยกเลิก")

	_, err = pool.Exec(context.Background(),
		`INSERT INTO password_resets (user_id, code_hash, expires_at)
		 VALUES ($1, '', now() + interval '15 minutes')`, int64(f.SuperAdminID))
	requirePgCode(t, err, pgCheckViolation, "code_hash ว่าง")
}

func TestPasswordResetRequestsAcceptUnknownEmail(t *testing.T) {
	pool := testsupport.NewDatabase(t)

	// ไม่มี foreign key ไป users โดยตั้งใจ — ต้องนับคำขอของอีเมลที่ไม่มีบัญชีด้วย
	mustExec(t, pool,
		`INSERT INTO password_reset_requests (email, ip) VALUES ('nobody@example.com', '203.0.113.7')`)

	var n int
	if err := pool.QueryRow(context.Background(),
		`SELECT count(*) FROM password_reset_requests
		 WHERE ip = '203.0.113.7' AND created_at > now() - interval '1 hour'`).Scan(&n); err != nil {
		t.Fatalf("นับคำขอไม่สำเร็จ: %v", err)
	}
	if n != 1 {
		t.Errorf("นับคำขอต่อ IP ได้ %d ต้องการ 1", n)
	}
}
