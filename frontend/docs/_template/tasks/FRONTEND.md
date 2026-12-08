# Frontend: <ชื่อหน้า> (FE-<a> – FE-<b>)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า <p> (รูปภาพที่ <n>)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| <n> | <p> | <อธิบาย> |

DoD ของทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**

## Section map จาก prototype
1. <ส่วนที่ 1>

## API จริงที่มีอยู่แล้ว (`docs/openapi.yaml`)
| ส่วนในหน้า | Endpoint | หมายเหตุ |
|---|---|---|
| <ส่วน> | `<METHOD /path>` | <field ที่ใช้ · error> |

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement (มีค่าที่แนะนำ)
1. **<เรื่อง>**: <prototype ว่าอย่างไร / ระบบหลังบ้านมีอะไร>
   - **แนะนำ**: <ทางเลือกที่แนะนำ>
   - ทางเลือก: <อีกทาง>

## Tasks

**FE-<n> · <ชื่อ>**
- ทำ: <ไฟล์ที่สร้าง/แก้>
- ขึ้นกับ: <FE-x>
- DoD:
  - <ผลที่ตรวจได้>
  - `npm test` ผ่าน · `CI=true npm run build` ผ่าน · ไม่มีไฟล์ใน `backend/` ถูกแก้

## สิ่งที่ต้องขอทีม backend
- <ถ้ามี>
