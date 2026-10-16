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
