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

// เทสชุดห้องพักสาขาประชาอุทิศ 45 ที่ seed สร้าง
//
// สัญญาที่ต้องยืนยัน: 173 ห้อง 2 ตึก ชั้น 2–5 (ชั้น 1 ไม่มีห้องพัก) · เลขห้องเรียงต่อกันข้ามตึกในชั้นเดียวกัน
// · อาคาร 1 = รายวัน 3 ห้อง (201–203) + รายเดือน 85 ห้อง ชั้นละ 22 · อาคาร 2 = รายเดือน 85 ห้อง ชั้น 2 มี 22 ที่เหลือชั้นละ 21
// · แบบห้องตามชั้น: 2–3 แอร์+เฟอร์นิเจอร์ 3,400 · 4 แอร์เปล่า 2,900 · 5 ห้องเปล่า 2,200 · ไม่มีลิฟต์
func TestPrachauthitRooms(t *testing.T) {
	rooms := prachauthitRooms()

	if len(rooms) != 173 {
		t.Fatalf("ได้ %d ห้อง ต้องการ 173", len(rooms))
	}

	type key struct {
		building string
		floor    int
	}
	wantPerFloor := map[key]int{
		{"1", 2}: 22, {"1", 3}: 22, {"1", 4}: 22, {"1", 5}: 22,
		{"2", 2}: 22, {"2", 3}: 21, {"2", 4}: 21, {"2", 5}: 21,
	}
	perFloor := map[key]int{}
	seen := map[string]bool{}
	daily, monthly := 0, 0
	perPrice := map[float64]int{}

	for _, rm := range rooms {
		if seen[rm.number] {
			t.Errorf("เลขห้อง %s ซ้ำ", rm.number)
		}
		seen[rm.number] = true
		perFloor[key{rm.building, rm.floor}]++

		if want := strconv.Itoa(rm.floor); len(rm.number) != 3 || rm.number[:1] != want {
			t.Errorf("ห้อง %s อยู่ชั้น %d เลขหน้าต้องเป็น %s", rm.number, rm.floor, want)
		}
		if slices.Contains(rm.amenities, "lift") {
			t.Errorf("ห้อง %s มีลิฟต์ แต่สาขานี้ไม่มีลิฟต์", rm.number)
		}
		if !slices.Contains(rm.amenities, "keycard") {
			t.Errorf("ห้อง %s ไม่มี keycard", rm.number)
		}
		if rm.sizeSqm != 21 {
			t.Errorf("ห้อง %s ขนาด = %v ต้องการ 21", rm.number, rm.sizeSqm)
		}

		if rm.stayType == "daily" {
			daily++
			if rm.building != "1" || rm.floor != 2 || rm.price != 500 {
				t.Errorf("ห้องรายวัน %s อยู่อาคาร %s ชั้น %d ราคา %v ต้องการ อาคาร 1 ชั้น 2 ราคา 500",
					rm.number, rm.building, rm.floor, rm.price)
			}
			continue
		}
		monthly++
		perPrice[rm.price]++

		var price float64
		var typeName string
		var aircon bool
		switch rm.floor {
		case 2, 3:
			price, typeName, aircon = 3400, "ห้องแอร์", true
		case 4:
			price, typeName, aircon = 2900, "ห้องเปล่า", true
		default:
			price, typeName, aircon = 2200, "ห้องเปล่า", false
		}
		if rm.price != price || rm.typeName != typeName {
			t.Errorf("ห้อง %s ชั้น %d = %v/%s ต้องการ %v/%s", rm.number, rm.floor, rm.price, rm.typeName, price, typeName)
		}
		if slices.Contains(rm.amenities, "aircon") != aircon {
			t.Errorf("ห้อง %s ชั้น %d มีแอร์ = %v ต้องการ %v", rm.number, rm.floor, !aircon, aircon)
		}
		if price == 3400 && !slices.Contains(rm.amenities, "furniture") {
			t.Errorf("ห้อง %s ราคา 3,400 ต้องมีเฟอร์นิเจอร์", rm.number)
		}
	}

	if daily != 3 || monthly != 170 {
		t.Errorf("รายวัน/รายเดือน = %d/%d ต้องการ 3/170", daily, monthly)
	}
	if perPrice[3400] != 84 || perPrice[2900] != 43 || perPrice[2200] != 43 {
		t.Errorf("จำนวนห้องตามราคา 3400/2900/2200 = %d/%d/%d ต้องการ 84/43/43",
			perPrice[3400], perPrice[2900], perPrice[2200])
	}
	for k, want := range wantPerFloor {
		if perFloor[k] != want {
			t.Errorf("อาคาร %s ชั้น %d มี %d ห้อง ต้องการ %d", k.building, k.floor, perFloor[k], want)
		}
	}
	if len(perFloor) != len(wantPerFloor) {
		t.Errorf("มีห้องอยู่ %d ตึก-ชั้น ต้องการ 8: %v", len(perFloor), perFloor)
	}

	// ห้องตัวอย่างเดิมต้องยังอยู่ และขอบของแต่ละตึก-ชั้น
	for _, n := range []string{"201", "203", "204", "222", "223", "244", "302", "322", "323", "343", "409", "511", "543"} {
		if !seen[n] {
			t.Errorf("ไม่พบห้อง %s", n)
		}
	}
	for _, n := range []string{"101", "200", "245", "344", "544", "601"} {
		if seen[n] {
			t.Errorf("ไม่ควรมีห้อง %s", n)
		}
	}
}

// เทสชุดห้องพักสาขาเจริญกรุงเพลสที่ seed สร้าง
//
// สัญญาที่ต้องยืนยัน: 142 ห้อง · ชั้น 2 = รายวัน 13 ห้อง (201–213) ราคา 950
// · ชั้น 3–8 = รายเดือน 129 ห้อง ราคา 7,700 ชั้นละ 21 เศษ 3 ห้องไปอยู่ชั้น 3–5
// · ไม่ระบุขนาดห้อง · ชั้น 1 ไม่มีห้องพัก
func TestCharoenkrungRooms(t *testing.T) {
	rooms := charoenkrungRooms()

	if len(rooms) != 142 {
		t.Fatalf("ได้ %d ห้อง ต้องการ 142", len(rooms))
	}

	wantPerFloor := map[int]int{2: 13, 3: 22, 4: 22, 5: 22, 6: 21, 7: 21, 8: 21}
	perFloor := map[int]int{}
	seen := map[string]bool{}
	daily, monthly := 0, 0

	for _, rm := range rooms {
		if seen[rm.number] {
			t.Errorf("เลขห้อง %s ซ้ำ", rm.number)
		}
		seen[rm.number] = true
		perFloor[rm.floor]++

		if want := strconv.Itoa(rm.floor); len(rm.number) != 3 || rm.number[:1] != want {
			t.Errorf("ห้อง %s อยู่ชั้น %d เลขหน้าต้องเป็น %s", rm.number, rm.floor, want)
		}

		wantStay, wantPrice := "monthly", 7700.0
		if rm.floor == 2 {
			wantStay, wantPrice = "daily", 950
		}
		if rm.stayType != wantStay || rm.price != wantPrice {
			t.Errorf("ห้อง %s ชั้น %d = %s/%v ต้องการ %s/%v",
				rm.number, rm.floor, rm.stayType, rm.price, wantStay, wantPrice)
		}
		if rm.stayType == "daily" {
			daily++
		} else {
			monthly++
		}

		if rm.sizeSqm != 0 {
			t.Errorf("ห้อง %s ขนาด = %v ต้องเป็น 0 (ไม่ระบุ)", rm.number, rm.sizeSqm)
		}
		if rm.typeName != "ห้องแอร์" {
			t.Errorf("ห้อง %s ประเภท = %q ต้องเป็น ห้องแอร์", rm.number, rm.typeName)
		}
		for _, code := range []string{"aircon", "lift", "keycard"} {
			if !slices.Contains(rm.amenities, code) {
				t.Errorf("ห้อง %s ไม่มี %s", rm.number, code)
			}
		}
	}

	if daily != 13 || monthly != 129 {
		t.Errorf("รายวัน/รายเดือน = %d/%d ต้องการ 13/129", daily, monthly)
	}
	for floor, want := range wantPerFloor {
		if perFloor[floor] != want {
			t.Errorf("ชั้น %d มี %d ห้อง ต้องการ %d", floor, perFloor[floor], want)
		}
	}
	if len(perFloor) != len(wantPerFloor) {
		t.Errorf("มีห้องอยู่ %d ชั้น ต้องการ 7 ชั้น (2–8): %v", len(perFloor), perFloor)
	}

	for _, n := range []string{"201", "213", "301", "322", "501", "522", "601", "621", "821"} {
		if !seen[n] {
			t.Errorf("ไม่พบห้อง %s", n)
		}
	}
	for _, n := range []string{"101", "200", "214", "323", "622", "822", "901"} {
		if seen[n] {
			t.Errorf("ไม่ควรมีห้อง %s", n)
		}
	}
}
