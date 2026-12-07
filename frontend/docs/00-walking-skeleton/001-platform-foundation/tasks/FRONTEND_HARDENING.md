# Frontend hardening: มาตรฐานที่ทุกหน้าต้องผ่าน

ยังไม่มี task ที่เปิดอยู่ · งานค้างที่เกี่ยวข้องอยู่ใน [backlog.md](../backlog.md)
อ้างอิง spec: AC-42 · กติกาจาก `docs/Task-FE/README.md`

## E2E checklist 4 สถานะ (DoD ของทุก task หน้าเว็บที่ดึงข้อมูลจาก API)
- `loading` — โครงร่างสีเทา
- `empty` — ข้อความบอกว่าไม่มีข้อมูล
- `error` — ข้อความพร้อมปุ่มลองใหม่ที่โหลดใหม่ได้จริง
- `success`
- ส่วนที่เป็นข้อความคงที่ล้วน (ไม่มี API) ไม่ต้องมี 4 สถานะ แต่ต้องระบุไว้ชัดในไฟล์ task ว่าเป็น static

## สิ่งที่ task หน้าเว็บตรวจเป็นประจำ (จากบันทึกใน CHANGELOG ของแต่ละหน้า)
- `npm test` ผ่าน · `npm run build` ไม่มี warning · `eslint` สะอาด
- responsive ที่ 390 / 820 / 1440px ไม่มี horizontal scroll
- ตรวจด้วย browser จริงกับ backend จริง ไม่ mock
- ไม่มี console error หรือ page error
- ข้อมูลที่สร้างระหว่างเทสต้องคืนค่าให้ตรง baseline หลังเทส
