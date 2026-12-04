package main

import "fmt"

// roomSeed คือห้องพักหนึ่งห้องที่ seed ใส่ลงสาขา
// typeName ว่าง = ไม่ระบุประเภทห้อง (room_type_id เป็น NULL)
// cover คือรูปปกห้อง เป็น path ใต้ uploads/<slug>/ ของสาขานั้น (ดู images.go)
type roomSeed struct {
	number, building string
	floor            int
	stayType         string
	price            float64
	sizeSqm          float64
	typeName         string
	amenities        []string
	cover            string
}

// bangkhaeRooms สร้างห้องพักสาขาบางแคทั้งตึก — 170 ห้อง รายเดือนทั้งหมด (สาขานี้ไม่รับรายวัน)
//
// ห้องอยู่ชั้น 2–8 (ชั้น 1 ไม่มีห้องพัก) เลขห้องคือ <ชั้น><ลำดับ 2 หลัก> เช่น 201, 824
// แบ่งชั้นละเท่า ๆ กัน 24 ห้อง เศษ 2 ห้องไปอยู่ชั้นล่างสุด (ชั้น 2 และ 3 มี 25 ห้อง)
//
// ราคาและขนาดตามช่วงชั้น: 2–4 = 3,500 บาท 30 ตร.ม. · 5–6 = 4,000 บาท 36 ตร.ม. · 7–8 = 4,500 บาท 46 ตร.ม.
func bangkhaeRooms() []roomSeed {
	const (
		total      = 170
		firstFloor = 2
		lastFloor  = 8
	)
	floors := lastFloor - firstFloor + 1
	perFloor, extra := total/floors, total%floors

	rooms := make([]roomSeed, 0, total)
	for floor := firstFloor; floor <= lastFloor; floor++ {
		count := perFloor
		if floor-firstFloor < extra {
			count++
		}

		price, size := 3500.0, 30.0
		switch {
		case floor >= 7:
			price, size = 4500, 46
		case floor >= 5:
			price, size = 4000, 36
		}

		for i := 1; i <= count; i++ {
			rooms = append(rooms, roomSeed{
				number: fmt.Sprintf("%d%02d", floor, i), building: "1", floor: floor,
				stayType: "monthly", price: price, sizeSqm: size,
				amenities: []string{"furniture", "keycard", "lift"},
				cover:     "bk-2.jpg",
			})
		}
	}
	return rooms
}

// prachauthitRooms สร้างห้องพักสาขาประชาอุทิศ 45 ทั้งสองตึก — 173 ห้อง (รายวัน 3 + รายเดือน 170)
//
// 2 ตึก สูง 5 ชั้น ชั้น 1 ไม่มีห้องพัก · รายเดือนแบ่งครึ่งตึกละ 85 ห้อง
// อาคาร 1 มีรายวันเพิ่ม 3 ห้องที่ชั้น 2 (201–203) รวม 88 ห้อง ชั้นละ 22
// อาคาร 2 มี 85 ห้อง ชั้นละ 21 เศษ 1 ห้องไปอยู่ชั้น 2
//
// เลขห้องคือ <ชั้น><ลำดับ 2 หลัก> เรียงต่อกันข้ามตึกในชั้นเดียวกัน (อาคาร 1 ก่อน) เพราะเลขห้องห้ามซ้ำทั้งสาขา
// เช่น ชั้น 2: อาคาร 1 = 201–222 · อาคาร 2 = 223–244
//
// แบบห้องตามชั้น ทั้งสองตึก: 2–3 แอร์+เฟอร์นิเจอร์ 3,400 · 4 แอร์เปล่า 2,900 · 5 ห้องเปล่า 2,200
// ห้องตัวอย่างเดิม (201, 302, 409, 511) อยู่ในชุดนี้ด้วยราคาเดิม · สาขานี้ไม่มีลิฟต์
func prachauthitRooms() []roomSeed {
	const (
		dailyCount = 3
		firstFloor = 2
		lastFloor  = 5
		size       = 21
	)
	// ห้องต่อชั้นของแต่ละตึก (รวมห้องรายวันแล้ว)
	perBuilding := []struct {
		name     string
		perFloor map[int]int
	}{
		{"1", map[int]int{2: 22, 3: 22, 4: 22, 5: 22}},
		{"2", map[int]int{2: 22, 3: 21, 4: 21, 5: 21}},
	}

	rooms := make([]roomSeed, 0, 173)
	for floor := firstFloor; floor <= lastFloor; floor++ {
		seq := 0
		for _, b := range perBuilding {
			for i := 0; i < b.perFloor[floor]; i++ {
				seq++
				rm := roomSeed{
					number: fmt.Sprintf("%d%02d", floor, seq), building: b.name, floor: floor,
					stayType: "monthly", sizeSqm: size,
				}
				switch {
				case b.name == "1" && floor == 2 && seq <= dailyCount:
					rm.stayType, rm.price, rm.typeName = "daily", 500, "ห้องแอร์"
					rm.amenities = []string{"aircon", "private-bathroom", "bed", "fridge", "keycard"}
					rm.cover = "days/d-45-2.jpg"
				case floor <= 3:
					rm.price, rm.typeName = 3400, "ห้องแอร์"
					rm.amenities = []string{"aircon", "private-bathroom", "furniture", "bed", "desk", "keycard"}
					rm.cover = "month/m-45-3 (1).jpg"
				case floor == 4:
					rm.price, rm.typeName = 2900, "ห้องเปล่า"
					rm.amenities = []string{"aircon", "private-bathroom", "keycard"}
					rm.cover = "month/m-45-4 (1).jpg"
				default:
					rm.price, rm.typeName = 2200, "ห้องเปล่า"
					rm.amenities = []string{"private-bathroom", "keycard"}
					rm.cover = "month/m-45-6 (1).jpg"
				}
				rooms = append(rooms, rm)
			}
		}
	}
	return rooms
}

// charoenkrungRooms สร้างห้องพักสาขาเจริญกรุงเพลสทั้งตึก — 142 ห้อง (รายวัน 13 + รายเดือน 129)
//
// ตึกสูง 8 ชั้น ชั้น 1 ไม่มีห้องพัก เลขห้องคือ <ชั้น><ลำดับ 2 หลัก>
// ชั้น 2 เป็นรายวันทั้งชั้น 201–213 ราคา 950 บาท/คืน
// ชั้น 3–8 เป็นรายเดือน ชั้นละ 21 ห้อง เศษ 3 ห้องไปอยู่ชั้นล่าง (ชั้น 3–5 มี 22 ห้อง)
//
// ราคารายเดือนจริงขึ้นกับระยะสัญญา (1 เดือน 10,000 · 3 เดือน 8,700 · 6 เดือน 8,200 · 1 ปี 7,700)
// แต่ห้องเก็บได้ราคาเดียว จึงใช้ราคาเริ่มต้น 7,700 และเขียนตารางเต็มไว้ใน description ของสาขา
// ยังไม่รู้ขนาดห้อง sizeSqm จึงเป็น 0 (ลง DB เป็น NULL)
func charoenkrungRooms() []roomSeed {
	const (
		dailyCount   = 13
		monthlyTotal = 129
		firstMonthly = 3
		lastFloor    = 8
	)

	rooms := make([]roomSeed, 0, dailyCount+monthlyTotal)
	for i := 1; i <= dailyCount; i++ {
		rooms = append(rooms, roomSeed{
			number: fmt.Sprintf("2%02d", i), building: "1", floor: 2,
			stayType: "daily", price: 950, typeName: "ห้องแอร์",
			amenities: []string{"aircon", "private-bathroom", "bed", "fridge", "keycard", "lift"},
			cover:     "ckp-24.jpg",
		})
	}

	floors := lastFloor - firstMonthly + 1
	perFloor, extra := monthlyTotal/floors, monthlyTotal%floors
	for floor := firstMonthly; floor <= lastFloor; floor++ {
		count := perFloor
		if floor-firstMonthly < extra {
			count++
		}
		for i := 1; i <= count; i++ {
			rooms = append(rooms, roomSeed{
				number: fmt.Sprintf("%d%02d", floor, i), building: "1", floor: floor,
				stayType: "monthly", price: 7700, typeName: "ห้องแอร์",
				amenities: []string{"aircon", "private-bathroom", "furniture", "keycard", "lift"},
				cover:     "ckp-27.jpg",
			})
		}
	}
	return rooms
}
