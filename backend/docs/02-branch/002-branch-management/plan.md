# Plan: Branch management (ระบบหลังบ้าน)

ต้นฉบับ `docs/PLAN.md` ไม่มีแผนเฉพาะของ feature นี้ · สถาปัตยกรรมกลางดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ช่องทางเขียน: `PUT /admin/branch`, `PUT /admin/branch/amenities`, `PUT /admin/branch/nearby`, `POST /admin/branch/cover`, `POST /admin/branch/images/upload`, `DELETE /admin/branch/images/{id}` — admin ไม่ระบุสาขา (ใช้สาขาตัวเอง) · super admin ต้องระบุ `branch_id` ทาง query (AC-4)
- ทั้งสามเส้น `PUT` แทนที่ทั้งชุด · ไม่ส่ง `cover_image_url` = คงรูปปกเดิม
- แผนที่ต้องทำ (จาก T-27, T-29): migration เพิ่มกฎห้ามติดลบของค่าทำสัญญา เงินประกัน ค่าล่วงหน้า ค่าน้ำ ค่าไฟ · ส่งตัวจัดการธุรกรรมเข้า branch service ให้ตั้งสิ่งอำนวยความสะดวกและสถานที่ใกล้เคียงในธุรกรรมเดียว
- ไม่มีช่องทางดึงสาขาเดี่ยวของ admin รวมสาขาที่ปิด (หน้าเว็บใช้ `GET /branches/{id}` ของ Guest ซึ่งได้ 404 เมื่อสาขาปิด) — ดู backlog
