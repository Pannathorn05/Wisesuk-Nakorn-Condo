# Plan: Branch public (หน้าเว็บ)

ต้นฉบับไม่มีแผนเฉพาะ · สรุปจากโค้ดและบันทึกการทำงาน ตรวจไฟล์ 2026-10-16 · แผนกลางของหน้าเว็บดู [00/001-platform-foundation/plan.md](../../00-walking-skeleton/001-platform-foundation/plan.md)

- ข้อมูลสาขามาจาก `GET /branches` (หน้าแรก หน้ารวม ติดต่อเรา ส่วนท้าย ผ่าน `front-office/shared/hooks/useBranches.jsx`) และ `GET /branches/{id}` (หน้ารายละเอียด รับทั้งรหัสและชื่อย่อ — ลิงก์ใช้ชื่อย่อ)
- รูปสไลด์หน้าแรก แกลเลอรีสาขา และการ์ดประเภทห้อง มาจากรายชื่อไฟล์ที่เขียนไว้ใน `front-office/shared/assets/branchPhotos.jsx` (ไม่ได้อ่าน `branch.images` จาก API — ดู backlog F-M1)
- แผนที่: `front-office/branches/utils/mapEmbed.jsx` ใช้ `map_url` ถ้าเป็นลิงก์ฝังได้ → พิกัดที่เขียนไว้ในโค้ด (`BRANCH_COORDS`) → เดาจากที่อยู่ · `BranchMapPanel` ใช้ร่วมหน้ารายละเอียดสาขาและหน้าติดต่อเรา
- ป้ายไฮไลต์บนหน้ารวม: "{ตึก} อาคาร {ชั้น} ชั้น" จาก field จริง + สิ่งอำนวยความสะดวกเด่นของสาขา (`front-office/branches/utils/branchChips.jsx`) · ห้ามเดาตัวเลขที่ไม่มี field รองรับ
- ข้อความคงที่ (ไม่มี field รองรับ): แถบสิ่งอำนวยความสะดวกหน้าแรก, เวลาทำการ "พร้อมให้บริการทุกวัน 8:30 - 17:30 น." หน้าติดต่อเรา, ข้อความเงินประกันเมื่อ `deposit` เป็น 0
