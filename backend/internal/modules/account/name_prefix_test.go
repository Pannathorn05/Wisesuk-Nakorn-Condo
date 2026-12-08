// เทสคำนำหน้าชื่อ (name_prefix) ของทุกบัญชี
//
// checklist เทียบกับ AC ใน backend/docs/01-user
//
//	DB รับแค่ '' mr mrs miss unspecified                    -> TestNamePrefixDBAllowsOnlyKnownValues
//	สมัครสมาชิก (AC-1) บังคับเลือก 1 ใน 4                    -> TestRegisterRequiresNamePrefix
//	Google/Facebook (AC-24) ได้ค่าว่าง ไปเติมเองที่โปรไฟล์      -> TestOAuthRegisterLeavesNamePrefixEmpty
//	แก้โปรไฟล์ (AC-29) ไม่ส่ง = คงเดิม · ส่งต้องเป็น 1 ใน 4   -> TestUpdateProfileNamePrefix
//	สร้างผู้ดูแล บังคับ · แก้ผู้ดูแล ไม่ส่ง = คงเดิม             -> TestCreateAdminRequiresNamePrefix, TestUpdateAdminNamePrefix
//	activity log เก็บ changes.name_prefix                  -> TestUpdateProfileNamePrefix, TestUpdateAdminNamePrefix
package account_test

import (
	"context"
	"testing"

	"backend/internal/modules/account"
	"backend/internal/testsupport"
)

func strPtr(s string) *string { return &s }

// ยิง SQL ตรง เพื่อยืนยันว่ากฎอยู่ที่ฐานข้อมูล ไม่ใช่แค่ใน service
func TestNamePrefixDBAllowsOnlyKnownValues(t *testing.T) {
	pool := testsupport.NewDatabase(t)
	f := testsupport.Seed(t, pool)
	ctx := context.Background()

	var got string
	if err := pool.QueryRow(ctx, `SELECT name_prefix FROM users WHERE id = $1`, int64(f.MemberID)).Scan(&got); err != nil {
		t.Fatalf("อ่าน name_prefix ไม่ได้: %v", err)
	}
	if got != "" {
		t.Errorf("บัญชีที่ไม่ได้ระบุคำนำหน้าต้องได้ค่าว่าง แต่ได้ %q", got)
	}

	for _, ok := range []string{"", "mr", "mrs", "miss", "unspecified"} {
		mustExec(t, pool, `UPDATE users SET name_prefix = $2 WHERE id = $1`, int64(f.MemberID), ok)
	}

	for _, bad := range []string{"dr", "MR", "นาย", " mr"} {
		_, err := pool.Exec(ctx, `UPDATE users SET name_prefix = $2 WHERE id = $1`, int64(f.MemberID), bad)
		requirePgCode(t, err, pgCheckViolation, "name_prefix = "+bad)
	}
}

func TestRegisterRequiresNamePrefix(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()

	register := func(email, prefix string) (*account.TokenPair, error) {
		return e.svc.Register(ctx, account.RegisterInput{
			Email: email, Password: "Register!2026", NamePrefix: prefix,
			FirstName: "สมาชิก", LastName: "คำนำหน้า", Phone: "0812345678",
		}, "127.0.0.1")
	}

	for _, bad := range []string{"", "dr", "นาย"} {
		_, err := register("prefix-bad@wisetsuk.test", bad)
		assertFieldError(t, err, "name_prefix")
	}

	tokens, err := register("prefix-ok@wisetsuk.test", "miss")
	if err != nil {
		t.Fatalf("สมัครด้วย name_prefix = miss ต้องสำเร็จ: %v", err)
	}
	if tokens.User.NamePrefix != account.PrefixMiss {
		t.Errorf("name_prefix = %q ต้องการ miss", tokens.User.NamePrefix)
	}

	// "ไม่ระบุ" เป็นตัวเลือกที่ถูกต้อง ไม่ใช่ช่องว่าง
	if _, err := register("prefix-unspecified@wisetsuk.test", "unspecified"); err != nil {
		t.Fatalf("สมัครด้วย name_prefix = unspecified ต้องสำเร็จ: %v", err)
	}
}

func TestOAuthRegisterLeavesNamePrefixEmpty(t *testing.T) {
	e := newEnv(t)

	tokens := login(t, e, googleProfile("g-prefix", "oauth.prefix@example.com", "โอ", "ออท"))
	if tokens.User.NamePrefix != "" {
		t.Errorf("บัญชีจาก Google ยังไม่เคยเลือกคำนำหน้า ต้องได้ค่าว่าง แต่ได้ %q", tokens.User.NamePrefix)
	}
}

func TestUpdateProfileNamePrefix(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()

	member, err := e.repo.GetByID(ctx, e.fixture.MemberID)
	if err != nil {
		t.Fatalf("อ่านสมาชิกไม่ได้: %v", err)
	}
	update := func(prefix *string) (*account.User, error) {
		return e.svc.UpdateProfile(ctx, identityFor(member), account.UpdateProfileInput{
			NamePrefix: prefix,
			FirstName:  member.FirstName, LastName: member.LastName, Phone: "0812345678",
		}, "127.0.0.1")
	}

	// บัญชีเก่าที่ยังเป็นค่าว่าง เลือกคำนำหน้าได้ที่หน้าโปรไฟล์
	user, err := update(strPtr("mr"))
	if err != nil {
		t.Fatalf("UpdateProfile คืน error: %v", err)
	}
	if user.NamePrefix != account.PrefixMr {
		t.Fatalf("name_prefix = %q ต้องการ mr", user.NamePrefix)
	}
	a := testsupport.LastActivity(t, e.pool, "user.update_profile")
	if from, to, ok := testsupport.Change(a.Detail, "name_prefix"); !ok || from != "" || to != "mr" {
		t.Errorf("changes.name_prefix = %v → %v (ok=%v) ต้องการ '' → mr", from, to, ok)
	}

	// ไม่ส่งมา = คงค่าเดิม หน้าเว็บเก่าที่ยังไม่มีช่องนี้จะได้ไม่ล้างค่าทิ้ง
	user, err = update(nil)
	if err != nil {
		t.Fatalf("UpdateProfile โดยไม่ส่ง name_prefix คืน error: %v", err)
	}
	if user.NamePrefix != account.PrefixMr {
		t.Errorf("ไม่ส่ง name_prefix แต่ค่าเปลี่ยนเป็น %q ต้องคง mr ไว้", user.NamePrefix)
	}

	// ส่งมาต้องเป็น 1 ใน 4 ค่า — กลับไปเป็นค่าว่างไม่ได้
	for _, bad := range []string{"", "dr"} {
		_, err := update(strPtr(bad))
		assertFieldError(t, err, "name_prefix")
	}
}

func TestCreateAdminRequiresNamePrefix(t *testing.T) {
	e := newEnv(t)
	branch := newBranch(t, e, "branch-prefix", "สาขาคำนำหน้า")

	_, err := e.svc.CreateAdmin(context.Background(), superIdentity(e), account.CreateAdminInput{
		Email: "prefix.staff@wisetsuk.test", FirstName: "ทดสอบ", LastName: "คำนำหน้า",
		Phone: "0891112222", BranchID: branch,
	}, "127.0.0.1")
	assertFieldError(t, err, "name_prefix")

	user := createStaff(t, e, "prefix.staff@wisetsuk.test", branch)
	if user.NamePrefix == "" {
		t.Error("บัญชีผู้ดูแลที่สร้างใหม่ต้องมีคำนำหน้า")
	}
}

func TestUpdateAdminNamePrefix(t *testing.T) {
	e := newEnv(t)
	ctx := context.Background()
	branch := newBranch(t, e, "branch-prefix-up", "สาขาแก้คำนำหน้า")
	staff := createStaff(t, e, "prefix.update@wisetsuk.test", branch)

	update := func(prefix *string) (*account.User, error) {
		return e.svc.UpdateAdmin(ctx, superIdentity(e), staff.ID, account.UpdateAdminInput{
			NamePrefix: prefix,
			FirstName:  "ทดสอบ", LastName: "ผู้ดูแล", Phone: "0891112222", BranchID: &branch,
		}, "127.0.0.1")
	}

	updated, err := update(strPtr("mrs"))
	if err != nil {
		t.Fatalf("UpdateAdmin คืน error: %v", err)
	}
	if updated.NamePrefix != account.PrefixMrs {
		t.Fatalf("name_prefix = %q ต้องการ mrs", updated.NamePrefix)
	}
	a := testsupport.LastActivity(t, e.pool, "admin.update")
	if _, to, ok := testsupport.Change(a.Detail, "name_prefix"); !ok || to != "mrs" {
		t.Errorf("changes.name_prefix → %v (ok=%v) ต้องการ mrs", to, ok)
	}

	updated, err = update(nil)
	if err != nil {
		t.Fatalf("UpdateAdmin โดยไม่ส่ง name_prefix คืน error: %v", err)
	}
	if updated.NamePrefix != account.PrefixMrs {
		t.Errorf("ไม่ส่ง name_prefix แต่ค่าเปลี่ยนเป็น %q ต้องคง mrs ไว้", updated.NamePrefix)
	}

	_, err = update(strPtr("dr"))
	assertFieldError(t, err, "name_prefix")
}
