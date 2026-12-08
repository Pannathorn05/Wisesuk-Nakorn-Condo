// เทสตัวเลือกบรรทัดคำสั่งของ seed
//
// สัญญาที่ต้องยืนยัน: เวลาสูงสุดตั้งต้นต้องพอให้ seed ครบ 485 ห้องบนฐานข้อมูลที่อยู่ไกล
// (Railway สิงคโปร์ → Supabase โตเกียว ใช้ราว 2–3 นาที ค่าเดิม 2 นาทีจึงล้มทุกครั้ง)
// และปรับเองได้ด้วย -timeout
package main

import (
	"testing"
	"time"
)

func TestSeedFlagsDefaults(t *testing.T) {
	opts, err := parseFlags(nil)
	if err != nil {
		t.Fatalf("parseFlags: %v", err)
	}
	if opts.timeout < 10*time.Minute {
		t.Fatalf("timeout ตั้งต้น = %v ต้องไม่ต่ำกว่า 10 นาที", opts.timeout)
	}
	if opts.password != "" || opts.uploads != "" {
		t.Fatalf("password/uploads ตั้งต้นต้องว่าง (ให้ไปอ่านจาก config) ได้ %q / %q", opts.password, opts.uploads)
	}
}

func TestSeedFlagsOverride(t *testing.T) {
	opts, err := parseFlags([]string{"-timeout", "30m", "-uploads", "/no-images", "-password", "x"})
	if err != nil {
		t.Fatalf("parseFlags: %v", err)
	}
	if opts.timeout != 30*time.Minute {
		t.Fatalf("timeout = %v ต้องการ 30m", opts.timeout)
	}
	if opts.uploads != "/no-images" || opts.password != "x" {
		t.Fatalf("uploads/password = %q / %q", opts.uploads, opts.password)
	}
}

func TestSeedFlagsRejectNonPositiveTimeout(t *testing.T) {
	for _, v := range []string{"0s", "-1m"} {
		if _, err := parseFlags([]string{"-timeout", v}); err == nil {
			t.Fatalf("-timeout %s ต้องถูกปฏิเสธ", v)
		}
	}
}
