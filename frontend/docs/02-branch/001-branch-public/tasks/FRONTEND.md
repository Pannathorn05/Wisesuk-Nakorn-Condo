# Frontend: หน้าแรก หน้าสาขา และหน้าติดต่อเรา (FE-02 – FE-13, FE-19 – FE-20)

ย้ายจาก `docs/Task-FE/01-homepage.md` (ตัด FE-00, FE-01 ที่ย้ายไป 00-walking-skeleton), `02-branches.md`, `04-contact.md` เมื่อ 2026-10-16 · ไม่ได้แก้ข้อความ (ลดระดับหัวข้อลงหนึ่งชั้น ลิงก์ไฟล์เดิมชี้ไป `docs/Task-FE/`)
ทุก task เสร็จแล้ว ผลการตรวจอยู่ใน [CHANGELOG](../CHANGELOG.md) · งานค้างอยู่ใน [backlog](../backlog.md)
⚠ path ไฟล์ในเนื้อหาเป็นตำแหน่งเดิมก่อนจัดโฟลเดอร์ `front-office/` (2026-10-16)

---

# ส่วนที่ 1 — หน้าแรก (FE-02 – FE-07)

## Phase FE-1 — Homepage (Guest)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 1 — รูปภาพที่ 1 ("เป็นหน้า Homepage ที่เมื่อทุกคนกด link เข้ามาก็จะเจอหน้านี้") และรูปภาพที่ 2 (ต่อจากรูปที่ 1)
หมายเหตุ: รูปภาพที่ 1 และ 2 ในไฟล์ PDF เป็นภาพเดียวกันทุก byte — ยึด mockup เดียวเป็น source of truth

> 🔁 **Reverse-engineered จากโค้ดจริงเมื่อ 2026-10-04** — เอกสารนี้ถูกเขียนใหม่ให้ตรงกับสิ่งที่ `frontend/` ทำอยู่จริง
> (ไม่ใช่แผนก่อน implement) ทุกข้อด้านล่างตรวจจากโค้ด + เปิดหน้าจริงใน browser กับ backend ที่รันอยู่
> จุดที่โค้ด**ต่างจาก prototype** หรือ**ต่างจากแผนเดิม** ทำเครื่องหมาย ⚠️ ไว้ · จุดที่เป็น**ปัญหาที่ยังค้าง** ทำเครื่องหมาย 🔴

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
ขึ้นกับ `docs/c.md` และ `.claude/CLAUDE.md`: ห้ามแก้ backend, ห้าม hardcode ข้อมูลที่ API มีจริง, ห้าม mock แทน API จริง

---

### โครงไฟล์จริง

```
frontend/src/
├── pages/guest/Home/HomePage.jsx         # ประกอบ 5 section + ยิง useBranches() ครั้งเดียวแชร์ให้ 2 section
├── components/layout/
│   ├── GuestLayout.jsx                   # Header + <Outlet/> + Footer (ทุก route Guest)
│   ├── Header.jsx / Header.css           # โลโก้ + nav 4 เมนู + ปุ่ม auth + hamburger ≤900px
│   └── Footer.jsx / Footer.css           # เรียก useBranches() ของตัวเอง
├── components/home/
│   ├── HeroSection.jsx                   # ข้อความ static + carousel รูปจริงสุ่ม 15 รูป
│   ├── FacilitiesStrip.jsx               # static 4 รายการ
│   ├── BranchesSection.jsx               # การ์ดสาขา (GET /branches)
│   ├── StayTypeSection.jsx               # การ์ดรายวัน/รายเดือน (คำนวณจาก GET /branches เดียวกัน)
│   └── CtaSection.jsx                    # สลับเนื้อหาตามสถานะ login
├── components/common/                    # Skeleton, ErrorState, EmptyState, ImageWithFallback, CarouselDots
├── hooks/useBranches.jsx, useCarousel.jsx, useAsync.jsx, useAuthState.js
├── api/client.jsx, branchApi.jsx
├── assets/branchPhotos.jsx               # รายชื่อไฟล์รูปจริงใน backend/uploads/<slug>/ (fallback รูป)
└── utils/formatPrice.jsx, authStorage.jsx
```

---

### Section map — prototype เทียบกับสิ่งที่ทำจริง

| # | Section | prototype | ทำจริง |
|---|---|---|---|
| 1 | Header | โลโก้ + nav 4 เมนู + ปุ่ม "เข้าสู่ระบบ"/"สมัครสมาชิก" | ตรง · โลโก้เป็นไอคอนตึก (`IconBuilding`) + "วิเศษสุขนครคอนโด / และหอพักในเครือ" · ⚠️ login อยู่จะเหลือปุ่ม "ออกจากระบบ" ปุ่มเดียว (เพิ่มใน FE-24) |
| 2 | Hero | หัวข้อ + subtext 3 บรรทัด + 2 ปุ่ม + carousel (prev/next + dot **8 จุด**) บน **background รูปตึก** | ข้อความ/ปุ่มตรงคำต่อคำ · ⚠️ carousel ใช้รูปจริง**สุ่ม 15 รูป** จากทุกสาขา เล่นเองทุก 5 วินาที · ⚠️ dot แสดงสูงสุด **7 จุด** แบบหน้าต่างเลื่อน · ⚠️ **ไม่มี background รูปตึก** (พื้นสีเรียบ `--color-surface-alt`) |
| 3 | Facilities strip | คีย์การ์ด / รปภ. 24 ชั่วโมง / ที่จอดรถ / ห้องน้ำในตัว | ตรง (static) |
| 4 | สาขาของเรา | การ์ด 3 ใบ (รูป, ชื่อ, ที่อยู่, "ดูรายละเอียด →") | ตรง + subtext "เลือกสาขาที่สะดวกใกล้คุณ" · ⚠️ ลิงก์ไป `/branches/:slug` (ไม่ใช่ `:id`) |
| 5 | ประเภทห้องพัก | รายวัน **500–950 บาท/คืน**, รายเดือน **2,200–7,700 บาท/เดือน** | subtext "เลือกประเภทที่คุณต้องการ" · ⚠️ รายวันแสดง**ราคาเริ่มต้นอย่างเดียว** "ราคาเริ่มต้น 500 บาท/คืน" · ⚠️ รายเดือนจากข้อมูลจริง = "ราคา 2,200 - 10,000 บาท/เดือน" |
| 6 | CTA | "พร้อมจองห้องพักแล้วหรือยัง?" + เข้าสู่ระบบ/สมัครสมาชิก | ตรงตอนยังไม่ login · ⚠️ login อยู่ → ข้อความ "ค้นหาห้องว่างและจองออนไลน์ได้ทันที" + ปุ่ม "ค้นหาห้องพัก" ปุ่มเดียว |
| 7 | Footer | โลโก้, เมนู, รายชื่อสาขา, ติดต่อเรา (LINE, เบอร์ต่อสาขา), ลิขสิทธิ์ | ตรง · ⚠️ LINE แสดง `line_id` ของ**สาขาแรก**เป็นข้อความ (ไม่ใช่ลิงก์) · ลิขสิทธิ์ใช้ปีปัจจุบันจากเครื่อง |

---

### API ที่ใช้จริง

- **`GET /api/v1/branches`** → `{ data: Branch[] }` — endpoint **เดียว**ที่หน้า Home ใช้
  - backend คืนเฉพาะ `is_active = true` อยู่แล้ว (`docs/openapi.yaml`) · `useBranches` กรอง `is_active` ซ้ำฝั่ง client อีกชั้น (ไม่เสียหาย)
  - ใช้ field: `id`, `slug`, `name`, `address`, `cover_image_url`, `daily_price_from`, `monthly_price_min`, `monthly_price_max`, `phones`, `line_id`
- **ไม่ได้ใช้**: `/amenities` (ดูเหตุผลใน Gap), `/room-types` (**ไม่มีฟังก์ชันเรียกในโค้ดเลย**), `/rooms/search` (อยู่ใน `roomApi.jsx` แต่ใช้ในหน้าค้นหาห้อง ไม่ใช่หน้า Home)
- **ไฟล์ static ที่ backend เสิร์ฟ** `GET /uploads/<slug>/<file>` — ใช้เป็นรูป fallback (ดูหัวข้อรูปภาพ)
- ข้อมูลจริง ณ 2026-10-04 (curl): 3 สาขา active ทั้งหมด · `cover_image_url` ว่างทุกสาขา ·
  daily: 500 / ไม่มี / 950 · monthly: 2,200–3,400 / 3,500–4,500 / 7,700–10,000 · `line_id` = `@wisetsuk` ทุกสาขา

> หมายเหตุเอกสารเดิม: เคยเขียนว่า "`docs/openapi.yaml` เก่ากว่า backend และ list คืน array เปล่า" — **ไม่จริงแล้ว**
> openapi ปัจจุบันระบุ `{ data: [...] }` ตรงกับ backend

#### จำนวนครั้งที่ยิง `/branches` ต่อการเปิดหน้า

`HomePage` เรียก `useBranches()` ครั้งหนึ่ง (แชร์ให้ section 4 และ 5) และ `Footer` เรียก**อีกครั้งแยกกัน**
→ production ยิง **2 ครั้ง** · dev ยิง **4 ครั้ง** เพราะ `<React.StrictMode>` ใน `index.js` รัน effect ซ้ำ (วัดจริงใน browser)
แผนเดิม (FE-05) เขียนว่า "ไม่ยิงซ้ำ" — จริงเฉพาะระหว่าง section 4 กับ 5 เท่านั้น

---

### รูปภาพ — ลำดับ fallback ที่ใช้จริง (`assets/branchPhotos.jsx`)

`cover_image_url` / `RoomType.image_url` ยังว่างทุกรายการ จึงใช้ไฟล์รูปจริงที่อยู่ใน `backend/uploads/<slug>/` อยู่แล้ว
(backend เสิร์ฟผ่าน `GET /uploads/*` ไม่ต้องแก้ backend) — **รายชื่อไฟล์ถูกเขียนไว้ในโค้ด** ตาม slug จริงจาก seed

| จุดที่ใช้ | ลำดับ |
|---|---|
| การ์ดสาขา (`getBranchCover`) | `cover_image_url` → รูปแรกของสาขาจาก `branchPhotos` → ไอคอน placeholder (`ImageWithFallback`) |
| Hero carousel (`getAllBranchPhotos`) | สุ่มไม่ซ้ำ 15 รูปจาก pool ของทุกสาขา (สุ่มใหม่ทุกครั้งที่เข้าหน้า) → ไม่มีรูปเลยแสดงไอคอนตึก |
| การ์ดประเภทห้อง (`getStayTypePhoto`) | รูปตายตัว: รายวัน = `prachauthit-45/days/d-45-2.jpg`, รายเดือน = `prachauthit-45/month/m-45-3 (1).jpg` |

🔴 ถ้า backend เปลี่ยนชื่อ/ลบไฟล์ใน `uploads/` หรือเพิ่มสาขาใหม่ รูปจะไม่ตามเอง ต้องแก้ `branchPhotos.jsx` — พอ admin อัปโหลดรูปปกผ่าน API แล้ว (`cover_image_url` มีค่า) การ์ดสาขาจะใช้รูปจาก API อัตโนมัติ แต่ **hero และการ์ดประเภทห้องยังใช้รายชื่อไฟล์ในโค้ดต่อไป** (ไม่ได้อ่านจาก `Branch.images` ของ API)

---

### Gap / การตัดสินใจที่ใช้อยู่จริง

- **Facilities strip เป็น static** (`FacilitiesStrip.jsx`) — ไม่ผูก `GET /api/v1/amenities` เพราะ endpoint นั้นเป็น catalog ระดับห้อง/สาขา
  คนละความหมายกับ marketing strip และ "รปภ. 24 ชั่วโมง" ไม่มีใน catalog (ตอนนี้ catalog มี 24 รายการ มี `รปภ.`, `ห้องน้ำในตัว`, `keycard`, `ที่จอดรถ` แล้ว
  แต่ข้อความยังไม่ตรงคำ) — ยังคง static ตาม prototype
- ⚠️ **ราคารายวันแสดงแค่ "ราคาเริ่มต้น"** — `Branch` มีแค่ `daily_price_from` ไม่มีราคารายวันสูงสุด จึงทำช่วง "500–950" แบบภาพไม่ได้อย่างถูกความหมาย
  (950 คือราคา*เริ่มต้น*ของอีกสาขา ไม่ใช่ราคาสูงสุด) → เลือกแสดง min ของ `daily_price_from` อย่างเดียว
- ⚠️ **ราคารายเดือน = min(`monthly_price_min`) ถึง max(`monthly_price_max`)** ข้ามทุกสาขา → ข้อมูลจริงได้ 2,200–10,000 (ภาพ 7,700 เป็นตัวเลข mock)
  · กรองเฉพาะค่าที่เป็นตัวเลข > 0 · การ์ดใบไหนไม่มีข้อมูลเลยจะไม่แสดงใบนั้น · ไม่มีทั้งสองใบ → empty state
- ⚠️ **ลิงก์สาขาใช้ `slug`** (`/branches/prachauthit-45`) ทั้งการ์ดและ footer — backend รับทั้ง id และ slug (`GET /branches/{branchID}`)
- ⚠️ **Hero ไม่มีรูปตึกเป็น background** อย่างในภาพ — ใช้พื้นสีเรียบ + กล่องขาวครอบข้อความและ carousel
- ⚠️ **Hero carousel**: เลื่อนแบบ infinite loop (โคลนหัว/ท้าย), autoplay 5 วินาที (กดเองแล้วนับใหม่), รูปที่กำลังโชว์ซูมช้า ๆ ·
  dot จำกัด 7 จุดแบบหน้าต่างเลื่อน (`CarouselDots`, จุดริมย่อเล็กบอกว่ายังมีต่อ) เพราะมีรูป 15 รูป ภาพ 8 จุดเป็นแค่ mock
- **Footer ติดต่อเรา**: LINE ใช้ `line_id` ของสาขาแรก (ทุกสาขาเป็น `@wisetsuk` เหมือนกัน) แสดงเป็นข้อความ ไม่ได้ใช้ `getLineAddFriendUrl` ·
  เบอร์โทรแสดงทุกสาขาที่มี `phones` พร้อมชื่อสาขาบรรทัดล่าง
- 🔴 **CTA ไม่อัปเดตตอน logout บนหน้าแรก** — `CtaSection` อ่าน `isLoggedIn()` ครั้งเดียวตอน render ไม่ได้ subscribe แบบ `Header` (`useAuthState`)
  กด "ออกจากระบบ" ที่ header ขณะอยู่หน้า `/` → header เปลี่ยนเป็นปุ่มเข้าสู่ระบบแล้ว แต่ CTA ยังเป็นแบบ login อยู่จนกว่าจะรีโหลด
  (**ยืนยันใน browser จริง 2026-10-04**) · แก้ได้ด้วยการเปลี่ยนเป็น `const loggedIn = useAuthState();`
- 🔴 **Footer error state**: คอลัมน์ "สาขา" แสดง `ErrorState` + ปุ่มลองใหม่ แต่คอลัมน์ "ติดต่อเรา" ตอน error **ไม่แสดงอะไรเลย** (ซ่อนทั้งรายการ)
- **คอมเมนต์ในโค้ดยังอ้าง path เก่า** `docs/task/frontend/...` (เช่น `FacilitiesStrip.jsx`, `StayTypeSection.jsx`) — โฟลเดอร์ย้ายมาเป็น `docs/Task-FE/` แล้ว

---

**FE-02 · Hero Section** ✅
- ทำจริง: h1 "หอพักวิเศษสุขนคร คอนโด" + ลูกศร + subtext 3 บรรทัดคำต่อคำ · "ค้นหาห้องพัก" → `/rooms`, "ดูสาขาทั้งหมด" → `/branches` ·
  carousel ผ่าน `hooks/useCarousel.jsx` (ใช้ร่วมกับ gallery หน้ารายละเอียดสาขา) — prev/next/dot, วนสองทิศทาง, autoplay 5s, กันกดรัวแล้วรูปหาย
- DoD (ผ่าน): ไม่มีสถานะ API (รูปมาจากไฟล์ static) · ไม่มีรูปเลย → ไอคอนตึกแทน ไม่พัง · `App.test.js` ตรวจหัวข้อ h1
- ต่างจาก prototype: ไม่มี background รูปตึก · dot 7 จุด

**FE-03 · Facilities strip** ✅
- ทำจริง: static 4 รายการตามภาพ (`IconKeycard`, `IconGuard`, `IconParking`, `IconBathroom`) ไม่ผูก API
- DoD (ผ่าน): ข้อความ/ลำดับตรงภาพ · responsive ที่ 768px / 420px

**FE-04 · Section "สาขาของเรา"** ✅
- ทำจริง: รับ `activeBranches` จาก `HomePage` · การ์ด = รูป (ลำดับ fallback ตามหัวข้อรูปภาพ) + ชื่อ + ไอคอนหมุด + ที่อยู่ + "ดูรายละเอียด →" · ทั้งการ์ดเป็นลิงก์ `/branches/:slug`
- DoD (ผ่าน): loading = skeleton การ์ด 3 ใบ · empty = "ตอนนี้ยังไม่มีสาขาที่เปิดให้บริการ" · error = "โหลดรายชื่อสาขาไม่สำเร็จ" + ลองใหม่ · success = 3 การ์ดตรง API

**FE-05 · Section "ประเภทห้องพัก" (แยกตาม stay_type)** ✅
- ทำจริง: `aggregatePriceRanges()` ใน `StayTypeSection.jsx` คำนวณจาก `activeBranches` ชุดเดียวกับ FE-04 (ไม่ยิงเพิ่มในหน้า) ·
  รายวัน "ราคาเริ่มต้น {min} บาท/คืน" → `/rooms?stay_type=daily` · รายเดือน "ราคา {min} - {max} บาท/เดือน" → `/rooms?stay_type=monthly` (หน้าค้นหาอ่าน query นี้จริง) ·
  ตัวเลขผ่าน `formatPrice` (คั่นหลักพัน, ไม่มีทศนิยม)
- DoD (ผ่าน): สถานะผูกกับ `/branches` ของ FE-04 · loading = skeleton 2 ใบ · error = "โหลดข้อมูลราคาห้องพักไม่สำเร็จ" + ลองใหม่ · empty = "ยังไม่มีข้อมูลราคาห้องพัก" ·
  ตัวเลขตรงกับ min/max จริง (ตรวจ 2026-10-04: 500 / 2,200–10,000)
- ต่างจาก prototype: รายวันไม่เป็นช่วง (ดู Gap)

**FE-06 · CTA "พร้อมจองห้องพักแล้วหรือยัง?"** ⚠️
- ทำจริง: ยังไม่ login → "สมัครสมาชิกวันนี้ เพื่อจองห้องพักออนไลน์ได้ทันที" + เข้าสู่ระบบ (`/login`) / สมัครสมาชิก (`/register`) ·
  login อยู่ (มี access token ในเครื่อง — **ไม่ได้เช็ควันหมดอายุ**) → "ค้นหาห้องว่างและจองออนไลน์ได้ทันที" + ค้นหาห้องพัก (`/rooms`)
- DoD: ปุ่มนำทางถูกทั้งสองแบบ ✅ · **สลับสถานะทันทีเมื่อ login/logout ❌** (ดู 🔴 CTA ใน Gap — ต้องรีโหลดก่อน)

**FE-07 · Responsive + Visual QA** ✅ (มีจุดต่าง prototype ตามที่บันทึกไว้)
- ทำจริง: breakpoint หลัก — Header/Footer/Hero/การ์ดสาขา 900px · การ์ดสาขา 600px · ประเภทห้อง 620px · Facilities 768px/420px · CTA 560px
- DoD: ตรวจ responsive ที่ 390/820/1440px ไม่มี horizontal scroll (บันทึกใน `README.md` 2026-08-15) · `npm run build` ผ่าน · `npm test` 2 เทสของหน้า Home ผ่าน ·
  ไม่มีไฟล์ backend ถูกแก้
- จุดต่าง prototype ที่ยอมรับไว้: background hero, dot 7 จุด, ราคารายวัน, ราคารายเดือนสูงสุด (ข้อมูลจริง)

---

### งานค้างที่ควรแตก task ต่อ (ไม่ได้แก้ในรอบ reverse-engineer นี้)

1. 🔴 `CtaSection` เปลี่ยนไปใช้ `useAuthState()` ให้สลับทันทีตอน login/logout (แก้ 1 บรรทัด)
2. 🔴 Footer คอลัมน์ "ติดต่อเรา" ตอน error ควรมีข้อความ/ปุ่มลองใหม่ (หรืออ้างไปที่ error ของคอลัมน์สาขา)
3. ลด `/branches` เหลือครั้งเดียวต่อหน้า — ยก state ขึ้น `GuestLayout` หรือ cache ใน hook ให้ Footer กับ HomePage ใช้ร่วมกัน
4. Hero / การ์ดประเภทห้องอ่านรูปจาก `Branch.images` ของ API แทนรายชื่อไฟล์ในโค้ด (ตอนนี้ API มี images 15–45 รูปต่อสาขาแล้ว)
5. ตัดสินใจเรื่อง background รูปตึกของ hero (ต้องมีรูปตึกจริงที่ใช้ได้)
6. อัปเดตคอมเมนต์ในโค้ดที่อ้าง `docs/task/frontend/` → `docs/Task-FE/`

---

# ส่วนที่ 2 — หน้ารวมสาขา รายละเอียดสาขา แผนที่ (FE-08 – FE-13)

## Phase FE-2 — สาขาของเรา: หน้ารวมสาขา + รายละเอียดสาขา + แผนที่ (Guest)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 2–8 (รูปภาพที่ 3–12)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 3 | 2 | หน้ารวมสาขา (ทั้ง 3 สาขา) |
| 4–5 | 3 | รายละเอียดสาขา ประชาอุทิศ 45 (ต่อกัน 2 ภาพ = หน้าเดียวกัน) |
| 6 | 4 | แผนที่สาขา ประชาอุทิศ 45 |
| 7–8 | 5 | รายละเอียดสาขา บางแค |
| 9 | 6 | แผนที่สาขา บางแค |
| 10–11 | 7 | รายละเอียดสาขา เจริญกรุงเพลส |
| 12 | 8 | แผนที่สาขา เจริญกรุงเพลส |

ตรวจแล้ว: ภาพ 4-5/7-8/10-11 ใช้ **เทมเพลตเดียวกัน** (แค่คนละสาขา/ข้อมูล) และภาพ 6/9/12 ก็เป็นเทมเพลตเดียวกัน (tab "แผนที่" ของหน้าเดียวกับ 4-5 ไม่ใช่หน้าแยก) — จึงแตกเป็น 1 หน้ารวมสาขา + 1 หน้ารายละเอียดสาขา (มี 2 tab: รูปภาพ/แผนที่) ไม่ใช่ 12 หน้าแยกกัน

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
ขึ้นกับ `docs/c.md`, `.claude/CLAUDE.md`: ห้ามแก้ backend, ห้าม hardcode ข้อมูลที่ API มีจริง, ห้าม mock แทน API จริง

---

### Section map จาก prototype

**หน้ารวมสาขา** (`/branches`, ภาพ 3): title "สาขาในเครือทั้งหมด" + subtext static → รายการสาขาแนวนอน (รูปซ้าย + รายละเอียดขวา) ต่อสาขา 1 แถว: ชื่อ, 📍ที่อยู่, 📞เบอร์โทร, 💬LINE, chip ไฮไลต์ 2-3 อัน, เส้นคั่น, บรรทัด tagline พร้อมไอคอน, ปุ่ม "ดูรายละเอียด →" (ปุ่มทึบ ไม่ใช่ text-link แบบการ์ดหน้า Home)

**หน้ารายละเอียดสาขา** (`/branches/:id`, ภาพ 4-5, 7-8, 10-11): title + ที่อยู่ → tab "รูปภาพ" / "แผนที่" → gallery carousel (ซ้าย, ใหญ่) + sidebar "สาขาอื่น" 2 ใบ (ขวา, การ์ดเล็ก ไม่รวมสาขาตัวเอง) → section "รายละเอียด" (การ์ดซ้าย: ตัวเลข/ราคา/ข้อมูลติดต่อ, การ์ดขวา: สิ่งอำนวยความสะดวก) → section "สถานที่ใกล้เคียง" (จัดกลุ่มตามหมวด)

**หน้าแผนที่** (`/branches/:id/map`, ภาพ 6, 9, 12): หน้าเดียวกับรายละเอียดสาขา แค่ tab "แผนที่" ถูกเลือก — เนื้อหาส่วนอื่นทั้งหมด (รายละเอียด/สิ่งอำนวยความสะดวก/สถานที่ใกล้เคียง/sidebar) เหมือนเดิมทุกอย่าง เปลี่ยนแค่บล็อก gallery เป็นแผนที่

Header nav ("สาขาของเรา" ไฮไลต์) ใช้ของเดิมจาก FE-01 ได้เลย ไม่ต้องแก้ (NavLink ที่ `/branches` จับ path ย่อยอยู่แล้ว)

---

### Gap ที่เจอ — เช็คกับ backend ที่รันจริงแล้ว (curl `localhost:8080`) ไม่ใช่แค่เดาจาก prototype

- **`nearby_places` หายไปจริงสำหรับ 2 ใน 3 สาขา** — ไม่ใช่แค่ array ว่าง แต่ **key หายไปทั้ง key** จาก response (`omitempty` ฝั่ง backend) ทั้งบน `GET /branches` และ `GET /branches/:id` มีแค่ "วิเศษสุขนครคอนโด ประชาอุทิศ 45" ที่มีข้อมูล (4 รายการ) ส่วน "บางแค" กับ "เจริญกรุงเพลส" ไม่มีเลย → ต้องเขียนโค้ดกัน `undefined` ไว้ (`branch.nearby_places ?? []`) และต้อง "success" QA case กับสาขาที่ไม่มีข้อมูลจริง ๆ ไม่ใช่เทสแต่กรณีมีข้อมูล
- **`daily_price_from` หายไปจริงสำหรับสาขาที่ไม่มีห้องรายวัน** (บางแค) เหมือนกัน (key หาย ไม่ใช่ 0) → บรรทัด "รายวัน:" ต้องโชว์ `-` เมื่อ key ไม่มี ตรงกับที่ prototype ภาพ 7 โชว์ "รายวัน: -"
- **ไม่มี field ราคา/ค่าบริการที่จอดรถ** ใน Branch เลย (ตรวจ key ทั้งหมดของ response แล้วไม่มี) แต่ prototype ภาพ 5 (ประชาอุทิศ 45) โชว์ "ที่จอดรถ: ฟรี" และภาพ 8 (บางแค) โชว์ "ที่จอดรถ: 500 บาท/เดือน" — เป็นตัวเลข ไม่ใช่ boolean เดียว → **ไม่มี field จริงรองรับตอนนี้** ตัดสินใจตอนทำ FE-10: ใช้ amenity `parking` (มี/ไม่มี) แสดงแค่ "มีที่จอดรถ" / "ไม่มีที่จอดรถ" (ไม่เดาราคา) หรือข้ามบรรทัดนี้ไปก่อน — **ห้ามพิมพ์ตัวเลขราคาที่ไม่มีข้อมูลจริงรองรับ**
- **"รปภ. 24 ชั่วโมง" ไม่มีใน amenities catalog จริง** (ตรวจ `GET /api/v1/amenities` ครบ 12 code แล้วไม่มี) แต่ prototype ใส่ "รปภ." ต่อท้ายกล่อง "สิ่งอำนวยความสะดวก" ของทุกสาขาเหมือนเป็นข้อความตายตัว — เหมือนกับ gap เดียวกับ facilities strip หน้า Home (ดู `01-homepage.md`) → **ห้ามยัด "รปภ." เข้าไปเองถ้า `branch.amenities` จริงไม่มี** ให้ render เท่าที่ API มีจริงเท่านั้น
- **`map_url` ว่างเปล่าทุกสาขา** ในข้อมูลจริงตอนนี้ (ยังไม่ได้ตั้งค่า) → ต้องมี empty-state "ยังไม่มีแผนที่สำหรับสาขานี้" รูปแบบจริงของ `map_url` (embed URL ตรง ๆ หรือลิงก์ธรรมดา) ยังไม่รู้เพราะไม่มีข้อมูลตัวอย่าง — ให้เขียนโค้ดรองรับทั้ง 2 กรณีอย่างปลอดภัย (ลอง iframe embed ก่อน ถ้าไม่ใช่รูปแบบ embed ให้ fallback เป็นลิงก์ "เปิดใน Google Maps" แทน) และห้ามฝัง API key แผนที่ใหม่เอง (`docs/c.md` ข้อ 22)
- **`deposit`/`advance_payment` เป็น 0 ทุกสาขาในข้อมูลจริง** แต่ prototype โชว์ "เงินประกัน: จ่ายล่วงหน้า 3 เดือนของราคาห้องพัก" เป็นข้อความสูตรคำนวณ ไม่ใช่ตัวเลข — ใช้ field `deposit`/`advance_payment` โชว์เป็นบาทจริงถ้า > 0 ในอนาคต ตอนนี้ (เป็น 0 ทั้งหมด) ให้โชว์ข้อความ static ตามสูตรที่ prototype เขียนไปก่อนได้ (เป็น business rule ทั่วไปของระบบ ไม่ใช่ข้อมูลเฉพาะสาขา)
- **chip ไฮไลต์บนหน้ารวมสาขา** ("2 อาคาร 5 ชั้น", "ใกล้ร้านสะดวกซื้อ", "ห้องกว้าง 21 ตร.ม.", "ลิฟท์ 2 ตัว") ไม่ได้มาจาก field เดียวแบบตรงไปตรงมา — ส่วนที่ตรงกับ field จริงแน่ ๆ คือ "{building_count} อาคาร {floor_count} ชั้น" เท่านั้น ส่วนอื่น ๆ (ห้องกว้างกี่ ตร.ม., ลิฟท์กี่ตัว) ไม่มี field รองรับ (ขนาดห้องอยู่ระดับ Room ไม่ใช่ Branch, จำนวนลิฟท์ไม่มีเก็บเลย) → ใช้แค่ (ก) chip อาคาร/ชั้น จาก field จริง และ (ข) เลือก amenity เด่นสูงสุด 2 ตัวจาก `branch.amenities` จริงมาทำเป็น chip (เช่นมี `convenience-store` → "ใกล้ร้านสะดวกซื้อ", มี `furniture` → "มีเฟอร์นิเจอร์ครบครัน") **ห้ามคำนวณ/เดาตัวเลขขนาดห้องหรือจำนวนลิฟท์ที่ไม่มีข้อมูลจริงรองรับ**
- **`tagline` คือ source ของบรรทัดท้ายบนหน้ารวมสาขา** ("ห่างจาก...") — เช็คแล้วตรงกับ prototype แนวคิดเดียวกัน (ระยะทาง/จุดเด่น) แต่ค่าจริงในข้อมูล seed ไม่ตรงคำต่อคำกับ prototype (คนละคนเขียน) → render `branch.tagline` ตรง ๆ ตามที่ backend ส่งมา ไม่ต้องพยายามคำนวณจาก `nearby_places` เอง

---

**FE-08 · ขยาย icon set ให้ครบตาม amenity.icon จริง + ตั้ง route**
- ทำ: เพิ่มไอคอนใน `src/components/icons/` ให้ครบ 12 code จริงจาก `GET /api/v1/amenities` (`tv, wind, wifi, refrigerator, shower, sofa, shield, camera, elevator, car, washing-machine, store`) + ไอคอน fallback เมื่อเจอ code ที่ไม่รู้จัก (กันพังถ้า backend เพิ่ม amenity ใหม่ภายหลัง) · เพิ่ม route `/branches/:branchId/map` ใน `AppRoutes.jsx` ชี้ไปหน้าเดียวกับ `/branches/:branchId` (คนละ initial tab)
- ขึ้นกับ: FE-00 (จาก `01-homepage.md`)
- DoD: map `icon` string → component ครบทั้ง 12 ตัวที่มีจริง เทียบกับผลจาก `GET /api/v1/amenities` แล้วไม่มีตัวไหนตกไอคอน fallback · route ใหม่ยังไม่ error (ยังเป็น placeholder ได้ในขั้นนี้ ไปทำเนื้อหาจริงใน FE-12)

**FE-09 · หน้ารวมสาขา (Branches List)** — แทนที่ `BranchesPage` placeholder
- ทำ: เชื่อม `GET /api/v1/branches` แสดงเฉพาะ `is_active` แถวละสาขา ตาม layout ที่ระบุใน section map ด้านบน — chip ไฮไลต์คำนวณตามกฎใน Gap (ห้าม hardcode/เดา), บรรทัด tagline จาก field จริง, บรรทัด stay-type (เช็คว่ามี `daily_price_from`/`monthly_price_min` หรือไม่ ไม่ใช่เช็คว่า > 0), ปุ่ม "ดูรายละเอียด →" ไป `/branches/:id`
- ขึ้นกับ: FE-08
- DoD: E2E checklist ครบ — loading = skeleton แถวรูปแบบเดียวกับ layout จริง (ไม่ใช่การ์ด grid แบบหน้า Home), empty = ไม่มีสาขา active เห็นข้อความชัดเจน, error = ปุ่มลองใหม่, success = จำนวนแถว/ชื่อ/ที่อยู่/tagline ตรงกับ API เป๊ะทุกตัวอักษร (เทียบ 3 สาขาจริงที่ backend มีตอนนี้) · เทียบ visual: ปุ่ม "ดูรายละเอียด" เป็นปุ่มทึบ ไม่ใช่ text-link

**FE-10 · หน้ารายละเอียดสาขา — โครง + รายละเอียด + สิ่งอำนวยความสะดวก** — แทนที่ `BranchDetailPage` placeholder
- ทำ: เชื่อม `GET /api/v1/branches/:branchID` — header (title+address), tab switcher "รูปภาพ"/"แผนที่" (default รูปภาพ, ยังไม่ต้องทำเนื้อหา tab แผนที่ในรอบนี้ ไปทำใน FE-12), gallery carousel (placeholder รูปแบบเดียวกับ hero เพราะยังไม่มีรูปห้องจริง), sidebar "สาขาอื่น" (อีก 2 สาขาจาก branches list เดียวกัน ไม่รวมตัวเอง — เรียก `GET /branches` เพิ่ม), การ์ด "รายละเอียด" (รายวัน/รายเดือน ใช้กฎ "-" เมื่อ key หาย, เงินประกัน ใช้กฎใน Gap, ค่าน้ำ, ค่าไฟ, ที่จอดรถ ใช้กฎใน Gap, จำนวนตึก, Line, เบอร์โทร, ที่อยู่), การ์ด "สิ่งอำนวยความสะดวก" (render จาก `branch.amenities` จริงด้วยไอคอนจาก FE-08 เท่านั้น)
- ขึ้นกับ: FE-08, FE-09 (ใช้ branch list เดียวกันสำหรับ sidebar)
- DoD: E2E checklist ครบ — loading (skeleton ทั้ง 2 การ์ด), empty (สาขาไม่มี amenities เลย → การ์ดขวาโชว์ข้อความแทนว่างเปล่า), error (รวม `branchID` ไม่อยู่ในรูปแบบ brn-001 → 400 และไม่พบสาขา → 404 ต้องแสดงเป็นภาษาคนทั้งคู่ ไม่ใช่ JSON ดิบ), success (ทุก field ตรงกับ backend จริง **รวมเคสสาขา "บางแค" ที่ไม่มีห้องรายวัน ต้องเห็น "รายวัน: -" ไม่ใช่หายไปทั้งบรรทัดหรือโชว์ 0**)

**FE-11 · "สถานที่ใกล้เคียง" (จัดกลุ่มตามหมวด)**
- ทำ: จัดกลุ่ม `branch.nearby_places` ตาม `category` → หัวข้อภาษาไทย (`education`→"สถานศึกษา", `hospital`→"โรงพยาบาล", `shopping`→"ห้างสรรพสินค้าและแหล่งช้อปปิ้ง", `park`→"สวนสาธารณะ", category อื่นที่ไม่รู้จัก→ใช้ค่า category ดิบแทน fallback) เรียงภายในกลุ่มตาม `sort_order` แสดงคู่ชื่อ+ระยะทาง
- ขึ้นกับ: FE-10 (ใช้ response เดียวกัน ไม่ยิง API เพิ่ม)
- DoD: E2E checklist ครบ — **empty ต้อง cover เคสจริงที่ 2 ใน 3 สาขาไม่มี `nearby_places` เลย (key หายทั้ง key ไม่ใช่ array ว่าง) ต้องไม่ throw error และเห็นข้อความที่เหมาะสมแทนทั้ง section** · loading/error ผูกกับ call เดียวกับ FE-10 · success = ทดสอบกับสาขา "ประชาอุทิศ 45" (มีข้อมูลจริง 4 รายการ ครบ 3 หมวด) จัดกลุ่ม/เรียงลำดับตรงกับ `sort_order` จริง

**FE-12 · Tab "แผนที่" + deep-link `/branches/:id/map`**
- ทำ: เนื้อหา tab "แผนที่" แทนที่บล็อก gallery ด้วย embed แผนที่จาก `branch.map_url` ตามกฎ fallback ใน Gap (iframe ถ้าเป็น embed URL / ลิงก์เปิดภายนอกถ้าไม่ใช่ / empty-state ถ้าว่าง) — sync กับ URL: เข้า `/branches/:id/map` ตรง ๆ ต้องเปิด tab แผนที่ทันที, กด tab "แผนที่" ต้องเปลี่ยน URL เป็น `/branches/:id/map` (และกลับ `/branches/:id` เมื่อกด tab "รูปภาพ")
- ขึ้นกับ: FE-10
- DoD: E2E checklist ครบ — loading/error/success ผูกกับ call เดียวกับ FE-10, empty = `map_url` ว่าง (เคสจริงตอนนี้ทั้ง 3 สาขา) ต้องเห็นข้อความ "ยังไม่มีแผนที่สำหรับสาขานี้" ไม่ใช่ error หรือ iframe ว่างเปล่า · deep-link เข้า `/branches/:id/map` ตรงจาก URL แล้ว tab แผนที่ต้อง active ทันทีโดยไม่ต้องกด

**FE-13 · Responsive + Visual QA ทั้ง 3 หน้า (List / Detail / Map)**
- ทำ: ไล่เทียบกับ prototype ทีละ section ตาม checklist เดียวกับ FE-07 ของ Homepage บน breakpoint desktop/tablet/mobile — เน้น sidebar "สาขาอื่น" และตาราง "สถานที่ใกล้เคียง" ที่มีคอลัมน์ 2 คอลัมน์บน desktop ต้องยุบเป็น 1 คอลัมน์บน mobile โดยไม่ overflow แนวนอน (ดูบทเรียนเรื่อง `grid-template-columns` ต้องใช้ `minmax(0, 1fr)` จาก `01-homepage.md`)
- ขึ้นกับ: FE-09, FE-10, FE-11, FE-12
- DoD: checklist เทียบ prototype ผ่านครบทุก section ที่ระบุใน `.claude/CLAUDE.md` · ตรวจ responsive จริงด้วย viewport แคบจริง (390px) ไม่ใช่แค่ย่อหน้าต่างเบราว์เซอร์ (Chrome headless ธรรมดามี floor ขั้นต่ำ ~500px ต้องใช้ device metrics override ถ้าทดสอบด้วย headless) · `npm run build` ผ่านไม่มี error/warning สำคัญ · ไม่มีไฟล์ backend ถูกแก้ (เช็ค git diff)

---

# ส่วนที่ 3 — ติดต่อเรา (FE-19 – FE-20)

## Phase FE-4 — ติดต่อเรา (Guest)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 13 (รูปภาพที่ 18)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 18 | 13 | หน้าติดต่อเรา: header static + การ์ดข้อมูลติดต่อ 3 ใบ (ต่อสาขา) พร้อมแผนที่ embed ต่อใบ + footer |

ตรวจแล้ว: มีภาพเดียวสำหรับทั้งหน้า ไม่มี tab/state อื่นให้แตกเพิ่ม — footer ที่เห็นในภาพตรงกับ `Footer` component ที่ implement ไปแล้วใน FE-01 ทุกจุด (โลโก้, เมนู, สาขา, ติดต่อเรา, ลิขสิทธิ์) ไม่ต้องแก้/สร้างใหม่

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
ขึ้นกับ `docs/c.md`, `.claude/CLAUDE.md`: ห้ามแก้ backend, ห้าม hardcode ข้อมูลที่ API มีจริง, ห้าม mock แทน API จริง

---

### Section map จาก prototype

**Header**: title "ติดต่อเรา" + subtext static "พร้อมให้บริการทุกวัน 8:30 - 17:30 น." (ไม่มี field API รองรับเวลาเปิด-ปิดทำการ — ดู Gap)

**Grid การ์ดข้อมูลติดต่อ** (3 คอลัมน์ desktop, 1 การ์ดต่อสาขา active):
1. ชื่อสาขา (หัวข้อการ์ด ตัวหนา)
2. 📍 ที่อยู่
3. 📞 เบอร์โทร (คั่นด้วย comma ถ้ามีหลายเบอร์)
4. 💬 LINE ID
5. 🗺️ ลิงก์ Google Maps เป็นข้อความคลิกได้ (URL เต็ม เปิดแท็บใหม่)
6. ด้านล่างการ์ด: กล่องแผนที่ **embed จริง** (มีปุ่ม zoom +/- ของ Google Maps เห็นในภาพ ไม่ใช่รูปนิ่ง)

**Footer**: ใช้ของเดิมจาก FE-01 ตรงเป๊ะ ไม่ต้องแก้

---

### Gap ที่เจอ — เช็คกับ backend ที่รันจริงแล้ว (curl `localhost:8080`) ไม่ใช่แค่เดาจาก prototype

- **`map_url` ว่างเปล่าทุกสาขาในข้อมูลจริงตอนนี้** เหมือน gap เดียวกับที่เจอใน `02-branches.md` (FE-12) — ต้องมี empty-state "ยังไม่มีแผนที่สำหรับสาขานี้" ไม่ใช่กล่องว่าง/error **ห้ามเขียน logic embed/fallback ใหม่** ให้ reuse `BranchMapPanel` + `isEmbeddableMapUrl` ที่มีอยู่แล้วตรง ๆ (ส่ง `mapUrl={branch.map_url}` `branchName={branch.name}`) ประหยัดงานและได้พฤติกรรมเดียวกันทั้งเว็บ
- **ที่อยู่/เบอร์โทร/LINE ID ตรงกับ prototype เป๊ะทุกตัวอักษร** เทียบ curl จริงกับภาพ 18 แล้ว (ทั้ง 3 สาขา) รวมถึง `line_id: "@wisetsuk"` ที่เหมือนกันทั้ง 3 สาขาในข้อมูลจริง — **ไม่ใช่บั๊ก** ตรงกับที่ prototype โชว์ซ้ำกันทั้ง 3 การ์ดเช่นกัน ไม่ต้องพยายามหาค่าที่ต่างกันมาใส่
- **ไม่มี field เวลาเปิด-ปิดทำการ** ใน Branch object เลย (เช็ค response ทุก key แล้วไม่มี) → บรรทัด "พร้อมให้บริการทุกวัน 8:30 - 17:30 น." เป็น business copy คงที่ ไม่ผูกกับสาขาไหนเป็นพิเศษ ใส่เป็นข้อความ static ที่หัวหน้าเดียว (เหมือนกรณี "รปภ."/สูตรเงินประกันใน `02-branches.md`) **ห้ามไปหา field เวลาเปิดปิดที่ไม่มีจริงมาแทน**
- **ไอคอนหน้าลิงก์ Google Maps (บรรทัด 5) กับไอคอนที่อยู่ (บรรทัด 2)** ในภาพต้นฉบับดูเป็นสัญลักษณ์ pin คล้ายกันทั้งคู่ แยกไม่ออกชัดจากความละเอียดภาพ — ใช้ `IconPin` (มีอยู่แล้วใน `src/components/icons`) ซ้ำได้ทั้ง 2 บรรทัด ไม่ต้องสร้างไอคอนใหม่ (ตรงกับ `IconPhone`/`IconLine` ที่ก็มีอยู่แล้วสำหรับบรรทัดเบอร์โทร/LINE)
- **`email` field มีอยู่ใน response แต่ว่างเปล่าทุกสาขา และ prototype ไม่โชว์บรรทัดอีเมลในการ์ดเลย** — ไม่ต้องเพิ่ม UI สำหรับ field นี้ในรอบนี้

---

**FE-19 · หน้าติดต่อเรา — แทนที่ `ContactPage` placeholder**
- ทำ: header (title + subtext static ตาม section map) → เชื่อม `GET /api/v1/branches` (reuse hook `useBranches` เดิมจาก FE-08 ตัวเดียวกับที่ Footer ใช้) → grid การ์ดต่อสาขา active: ชื่อ, ที่อยู่ (`IconPin`), เบอร์โทร join ด้วย `", "` (`IconPhone`), LINE ID ถ้ามีค่า (`IconLine`), ลิงก์ `map_url` เป็นข้อความคลิกได้เปิดแท็บใหม่ด้วย `IconPin` (ถ้า `map_url` ว่างไม่ต้องโชว์บรรทัดนี้ในการ์ด — ปล่อยให้กล่อง `BranchMapPanel` ด้านล่างเป็นคนแสดง empty-state แทน) → ใต้การ์ดแต่ละใบ reuse `BranchMapPanel` (component เดิมจาก FE-12) ส่ง `mapUrl`/`branchName` ของสาขานั้นตรง ๆ
- ขึ้นกับ: FE-00 (api client), FE-08 (`useBranches`), FE-12 (`BranchMapPanel`/`isEmbeddableMapUrl`)
- DoD: E2E checklist ครบ — loading = skeleton 3 การ์ด, error = ปุ่มลองใหม่, empty = ไม่มีสาขา active เห็นข้อความชัดเจน (ไม่ใช่หน้าขาว), success = จำนวนการ์ด/ที่อยู่/เบอร์/LINE ตรงกับ backend จริงทั้ง 3 สาขา (เทียบตัวอักษรกับภาพ 18) · แต่ละการ์ดที่ `map_url` ว่างต้องเห็น empty-state "ยังไม่มีแผนที่สำหรับสาขานี้" จาก `BranchMapPanel` ไม่ใช่กล่องว่างเปล่า

**FE-20 · Responsive + Visual QA**
- ทำ: ไล่เทียบกับ prototype ภาพ 18 ทีละจุดตาม checklist เดียวกับไฟล์ก่อนหน้า — grid 3 คอลัมน์ต้องยุบเป็น 1 คอลัมน์บน mobile โดยไม่ overflow แนวนอน (`minmax(0, 1fr)` ตามบทเรียนจาก `01-homepage.md`)
- ขึ้นกับ: FE-19
- DoD: ตรวจ responsive จริงที่ 390/820/1440px (device metrics override ไม่ใช่แค่ย่อหน้าต่าง) · `npm run build` ผ่านไม่มี error/warning สำคัญ · ไม่มีไฟล์ backend ถูกแก้ (เช็ค git diff)
