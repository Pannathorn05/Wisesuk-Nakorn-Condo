# Plan: Platform foundation (หน้าเว็บ)

ย้ายจาก `docs/PLAN.md` ข้อ 5 และข้อ 8 (บรรทัดของ frontend) เมื่อ 2026-10-16 · แก้ให้ตรงกับโค้ดจริงเมื่อ 2026-10-16 (ดู [changes](changes/README.md))
แผนส่วนอื่น (ขอบเขต, สถาปัตยกรรม backend, error handling, testing, ลำดับงาน M0–M9) อยู่ที่ [backend/docs](../../../../backend/docs/00-walking-skeleton/001-platform-foundation/plan.md)

## Frontend

```
pages → components → api/*.jsx → api/client.jsx
```

- เรียก API ผ่านฟังก์ชันใน `src/api/*.jsx` ที่เขียนเองตาม `docs/openapi.yaml` (ไม่ได้ generate) · response ห่อด้วย `{ data }` ต้อง unwrap ที่ชั้นนี้
- **component ห้ามเรียก `fetch` เอง** — `api/client.jsx` เป็นจุดเดียวที่ดูแล base URL และแนบ access token · ยังไม่ต่ออายุ token อัตโนมัติเมื่อ 401 (AC-43 ยังไม่ทำ)
- pages รู้จัก routing/สิทธิ์/สถานะหน้าจอ · components รับ props แล้ว render อย่างเดียว
- แปลง `error.code` เป็นข้อความผู้ใช้ที่ตารางเดียวกลางใน `api/client.jsx` (ใช้เมื่อระบบหลังบ้านไม่ได้ส่งข้อความมา)
- หน้าจอตาม `Prototype/ตัวอย่าง Website.pdf`

## เสร็จเมื่อไร
- frontend ไม่มี `fetch` นอก wrapper ชั้นเดียว (ตรวจ 2026-10-16: มีแค่ใน `api/client.jsx`)
