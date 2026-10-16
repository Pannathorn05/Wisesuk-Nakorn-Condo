// เทสชุดห้องพักสาขาบางแคที่ seed สร้าง
//
// สัญญาที่ต้องยืนยัน: 170 ห้อง ชั้น 2–8 เลขหน้าเป็นเลขชั้น แบ่งชั้นละ 24 ห้อง (เศษ 2 ห้องไปอยู่ชั้น 2 และ 3)
// รายเดือนทั้งหมด และราคา/ขนาดตามช่วงชั้น
package main

import (
	"slices"
	"strconv"
	"testing"
)

func TestBangkhaeRooms(t *testing.T) {
	rooms := bangkhaeRooms()

	if len(rooms) != 170 {
		t.Fatalf("ได้ %d ห้อง ต้องการ 170", len(rooms))
	}

	wantPerFloor := map[int]int{2: 25, 3: 25, 4: 24, 5: 24, 6: 24, 7: 24, 8: 24}
	perFloor := map[int]int{}
	seen := map[string]bool{}

	for _, rm := range rooms {
		if seen[rm.number] {
			t.Errorf("เลขห้อง %s ซ้ำ", rm.number)
		}
		seen[rm.number] = true
		perFloor[rm.floor]++

		// เลขห้อง 3 หลัก หลักหน้าคือชั้น สองหลักท้ายเริ่มที่ 01
		if want := strconv.Itoa(rm.floor); len(rm.number) != 3 || rm.number[:1] != want {
			t.Errorf("ห้อง %s อยู่ชั้น %d เลขหน้าต้องเป็น %s", rm.number, rm.floor, want)
		}
		if rm.stayType != "monthly" {
			t.Errorf("ห้อง %s stay_type = %s ต้องเป็น monthly (บางแคไม่มีรายวัน)", rm.number, rm.stayType)
		}

		var price, size float64
		switch {
		case rm.floor <= 4:
			price, size = 3500, 30
		case rm.floor <= 6:
			price, size = 4000, 36
		default:
			price, size = 4500, 46
		}
		if rm.price != price || rm.sizeSqm != size {
			t.Errorf("ห้อง %s ชั้น %d ราคา/ขนาด = %v/%v ต้องการ %v/%v",
				rm.number, rm.floor, rm.price, rm.sizeSqm, price, size)
		}

		for _, code := range []string{"lift", "keycard"} {
			if !slices.Contains(rm.amenities, code) {
				t.Errorf("ห้อง %s ไม่มี %s", rm.number, code)
			}
		}
	}

	for floor, want := range wantPerFloor {
		if perFloor[floor] != want {
			t.Errorf("ชั้น %d มี %d ห้อง ต้องการ %d", floor, perFloor[floor], want)
		}
	}
	if len(perFloor) != len(wantPerFloor) {
		t.Errorf("มีห้องอยู่ %d ชั้น ต้องการ 7 ชั้น (2–8): %v", len(perFloor), perFloor)
	}

	// ห้องแรกและห้องสุดท้ายของชั้นที่มีเศษ/ไม่มีเศษ
	for _, n := range []string{"201", "225", "301", "325", "401", "424", "801", "824"} {
		if !seen[n] {
			t.Errorf("ไม่พบห้อง %s", n)
		}
	}
	for _, n := range []string{"101", "200", "425", "901"} {
		if seen[n] {
			t.Errorf("ไม่ควรมีห้อง %s", n)
		}
	}
}
