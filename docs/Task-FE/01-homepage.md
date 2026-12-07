# Phase FE-1 — Homepage (Guest)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 1 — รูปภาพที่ 1 ("เป็นหน้า Homepage ที่เมื่อทุกคนกด link เข้ามาก็จะเจอหน้านี้") และรูปภาพที่ 2 (ต่อจากรูปที่ 1)
หมายเหตุ: รูปภาพที่ 1 และ 2 ในไฟล์ PDF เป็นภาพเดียวกันทุก byte — ยึด mockup เดียวเป็น source of truth

> 🔁 **Reverse-engineered จากโค้ดจริงเมื่อ 2026-10-04** — เอกสารนี้ถูกเขียนใหม่ให้ตรงกับสิ่งที่ `frontend/` ทำอยู่จริง
> (ไม่ใช่แผนก่อน implement) ทุกข้อด้านล่างตรวจจากโค้ด + เปิดหน้าจริงใน browser กับ backend ที่รันอยู่
> จุดที่โค้ด**ต่างจาก prototype** หรือ**ต่างจากแผนเดิม** ทำเครื่องหมาย ⚠️ ไว้ · จุดที่เป็น**ปัญหาที่ยังค้าง** ทำเครื่องหมาย 🔴

DoD ทุก task ที่ดึงข้อมูลจาก API ต้องผ่าน **E2E checklist 4 สถานะ: loading / empty / error (มีปุ่มลองใหม่) / success**
ขึ้นกับ `docs/c.md` และ `.claude/CLAUDE.md`: ห้ามแก้ backend, ห้าม hardcode ข้อมูลที่ API มีจริง, ห้าม mock แทน API จริง

---

## โครงไฟล์จริง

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

## Section map — prototype เทียบกับสิ่งที่ทำจริง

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

## API ที่ใช้จริง

- **`GET /api/v1/branches`** → `{ data: Branch[] }` — endpoint **เดียว**ที่หน้า Home ใช้
  - backend คืนเฉพาะ `is_active = true` อยู่แล้ว (`docs/openapi.yaml`) · `useBranches` กรอง `is_active` ซ้ำฝั่ง client อีกชั้น (ไม่เสียหาย)
  - ใช้ field: `id`, `slug`, `name`, `address`, `cover_image_url`, `daily_price_from`, `monthly_price_min`, `monthly_price_max`, `phones`, `line_id`
- **ไม่ได้ใช้**: `/amenities` (ดูเหตุผลใน Gap), `/room-types` (**ไม่มีฟังก์ชันเรียกในโค้ดเลย**), `/rooms/search` (อยู่ใน `roomApi.jsx` แต่ใช้ในหน้าค้นหาห้อง ไม่ใช่หน้า Home)
- **ไฟล์ static ที่ backend เสิร์ฟ** `GET /uploads/<slug>/<file>` — ใช้เป็นรูป fallback (ดูหัวข้อรูปภาพ)
- ข้อมูลจริง ณ 2026-10-04 (curl): 3 สาขา active ทั้งหมด · `cover_image_url` ว่างทุกสาขา ·
  daily: 500 / ไม่มี / 950 · monthly: 2,200–3,400 / 3,500–4,500 / 7,700–10,000 · `line_id` = `@wisetsuk` ทุกสาขา

> หมายเหตุเอกสารเดิม: เคยเขียนว่า "`docs/openapi.yaml` เก่ากว่า backend และ list คืน array เปล่า" — **ไม่จริงแล้ว**
> openapi ปัจจุบันระบุ `{ data: [...] }` ตรงกับ backend

### จำนวนครั้งที่ยิง `/branches` ต่อการเปิดหน้า

`HomePage` เรียก `useBranches()` ครั้งหนึ่ง (แชร์ให้ section 4 และ 5) และ `Footer` เรียก**อีกครั้งแยกกัน**
→ production ยิง **2 ครั้ง** · dev ยิง **4 ครั้ง** เพราะ `<React.StrictMode>` ใน `index.js` รัน effect ซ้ำ (วัดจริงใน browser)
แผนเดิม (FE-05) เขียนว่า "ไม่ยิงซ้ำ" — จริงเฉพาะระหว่าง section 4 กับ 5 เท่านั้น

---

## รูปภาพ — ลำดับ fallback ที่ใช้จริง (`assets/branchPhotos.jsx`)

`cover_image_url` / `RoomType.image_url` ยังว่างทุกรายการ จึงใช้ไฟล์รูปจริงที่อยู่ใน `backend/uploads/<slug>/` อยู่แล้ว
(backend เสิร์ฟผ่าน `GET /uploads/*` ไม่ต้องแก้ backend) — **รายชื่อไฟล์ถูกเขียนไว้ในโค้ด** ตาม slug จริงจาก seed

| จุดที่ใช้ | ลำดับ |
|---|---|
| การ์ดสาขา (`getBranchCover`) | `cover_image_url` → รูปแรกของสาขาจาก `branchPhotos` → ไอคอน placeholder (`ImageWithFallback`) |
| Hero carousel (`getAllBranchPhotos`) | สุ่มไม่ซ้ำ 15 รูปจาก pool ของทุกสาขา (สุ่มใหม่ทุกครั้งที่เข้าหน้า) → ไม่มีรูปเลยแสดงไอคอนตึก |
| การ์ดประเภทห้อง (`getStayTypePhoto`) | รูปตายตัว: รายวัน = `prachauthit-45/days/d-45-2.jpg`, รายเดือน = `prachauthit-45/month/m-45-3 (1).jpg` |

🔴 ถ้า backend เปลี่ยนชื่อ/ลบไฟล์ใน `uploads/` หรือเพิ่มสาขาใหม่ รูปจะไม่ตามเอง ต้องแก้ `branchPhotos.jsx` — พอ admin อัปโหลดรูปปกผ่าน API แล้ว (`cover_image_url` มีค่า) การ์ดสาขาจะใช้รูปจาก API อัตโนมัติ แต่ **hero และการ์ดประเภทห้องยังใช้รายชื่อไฟล์ในโค้ดต่อไป** (ไม่ได้อ่านจาก `Branch.images` ของ API)

---

## Gap / การตัดสินใจที่ใช้อยู่จริง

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

**FE-00 · API client พื้นฐาน** ✅
- ทำจริง: `api/client.jsx` จุดเดียวรู้ base URL (`REACT_APP_API_BASE_URL`, ค่าตั้งต้น `http://localhost:8080/api/v1`) + `API_ORIGIN` สำหรับประกอบ URL ไฟล์ static ·
  แปลง error เป็น `ApiError` (`code`/`message`/`fields`/`status`, มีตารางข้อความไทยสำรองตาม `error.code`) และ `NetworkError` (เน็ตหลุด/backend ปิด) ·
  response ที่ไม่ใช่ JSON (เช่น 502 HTML) → `ApiError internal_error` ไม่ปล่อย SyntaxError · แนบ `Authorization` ถ้ามี token ·
  `api/branchApi.jsx` (`listBranches`, `getBranch`) · `hooks/useAsync.jsx` hook กลาง loading/error/refetch + abort เมื่อ unmount
- DoD (ผ่าน): ไม่มี `fetch` ตรงใน component · ยิง `GET /api/v1/branches` จริงได้ผล

**FE-01 · Layout: Header + Footer** ✅
- ทำจริง: `GuestLayout` ห่อทุก route Guest · `Header` — nav 4 เมนู active ตาม route (`NavLink`, หน้าหลักใช้ `end`), ปุ่ม auth แยกชุด desktop กับในเมนู mobile,
  hamburger ที่ ≤900px ปิดเมนูเองเมื่อกดลิงก์, login อยู่ → ปุ่ม "ออกจากระบบ" (ยิง logout แบบ best-effort แล้วล้าง token กลับหน้าแรก) ·
  `Footer` — โลโก้, เมนู, รายชื่อสาขา (ลิงก์ slug), ติดต่อเรา (LINE สาขาแรก + เบอร์ทุกสาขา), ลิขสิทธิ์ปีปัจจุบัน
- DoD (ผ่าน): loading = skeleton 3 บรรทัดในคอลัมน์สาขา · empty = "ยังไม่มีสาขาที่เปิดให้บริการ" · error = ข้อความ + ปุ่มลองใหม่ (คอลัมน์สาขา) · success = ชื่อ/เบอร์ตรง API ·
  nav ทุกลิงก์ไปหน้าจริง · `App.test.js` ตรวจเมนู 4 รายการ
- ค้าง: ดู 🔴 Footer error state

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

## งานค้างที่ควรแตก task ต่อ (ไม่ได้แก้ในรอบ reverse-engineer นี้)

1. 🔴 `CtaSection` เปลี่ยนไปใช้ `useAuthState()` ให้สลับทันทีตอน login/logout (แก้ 1 บรรทัด)
2. 🔴 Footer คอลัมน์ "ติดต่อเรา" ตอน error ควรมีข้อความ/ปุ่มลองใหม่ (หรืออ้างไปที่ error ของคอลัมน์สาขา)
3. ลด `/branches` เหลือครั้งเดียวต่อหน้า — ยก state ขึ้น `GuestLayout` หรือ cache ใน hook ให้ Footer กับ HomePage ใช้ร่วมกัน
4. Hero / การ์ดประเภทห้องอ่านรูปจาก `Branch.images` ของ API แทนรายชื่อไฟล์ในโค้ด (ตอนนี้ API มี images 15–45 รูปต่อสาขาแล้ว)
5. ตัดสินใจเรื่อง background รูปตึกของ hero (ต้องมีรูปตึกจริงที่ใช้ได้)
6. อัปเดตคอมเมนต์ในโค้ดที่อ้าง `docs/task/frontend/` → `docs/Task-FE/`
