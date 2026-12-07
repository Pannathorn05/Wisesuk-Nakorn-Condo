# Frontend: สมัคร เข้าสู่ระบบ และประตูผู้ดูแล (FE-21 – FE-29)

ย้ายจาก `docs/Task-FE/05-login-register.md` และ `docs/Task-FE/06-admin-login.md` เมื่อ 2026-10-16 · เนื้อหาเป็นแผนก่อน implement (ลดระดับหัวข้อลงหนึ่งชั้น ไม่ได้แก้ข้อความ)
ทุก task เสร็จแล้ว ผลการตรวจและการตัดสินใจตาม Gap อยู่ใน [CHANGELOG](../CHANGELOG.md) และ [changes](../changes/README.md)
⚠ path ไฟล์ในเนื้อหาเป็นตำแหน่งเดิมก่อนจัดโฟลเดอร์ `front-office/` (2026-10-16) · ข้อกำหนดเบอร์ `^[0-9]{9,10}$` ในเนื้อหาไม่ตรงกับระบบหลังบ้านจริง (ดู [backlog](../backlog.md))

---

# ส่วนที่ 1 — Phase FE-5 Login / Register (Guest)

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 14 (รูปภาพที่ 19–20)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 19 | 14 | หน้าเข้าสู่ระบบ — 2 การ์ดซ้าย/ขวาในภาพเดียวกันคือ state เดียวกัน (ซ้าย = ซ่อนรหัสผ่าน, ขวา = กดไอคอนตาแล้วเห็นรหัสผ่านเป็นตัวอักษรจริง) ไม่ใช่ 2 หน้าคนละแบบ |
| 20 | 14 | หน้าสมัครสมาชิก — เช่นเดียวกัน 2 การ์ดคือ state เดียวกันของฟอร์มเดียว (toggle แสดง/ซ่อนรหัสผ่าน) |

ตรวจแล้ว: มีภาพเดียว(ต่อหน้า)สำหรับทั้ง flow ไม่มี tab/state อื่นให้แตกเพิ่มนอกจาก toggle แสดงรหัสผ่านที่เห็นในภาพอยู่แล้ว

DoD ทุก task ที่ยิง API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: idle → submitting (ปุ่มโชว์ loading/disabled กันกดซ้ำ) → error (ข้อความจริงจาก backend) → success** — หน้านี้ไม่มี "empty state" แบบหน้าที่ดึงลิสต์ เพราะเป็นฟอร์ม ไม่ใช่หน้าดึงข้อมูลมาแสดง
ขึ้นกับ `docs/c.md`, `.claude/CLAUDE.md`: ห้ามแก้ backend, ห้ามเขียน authentication backend ใหม่, ห้ามสร้าง Member Dashboard/Profile/Booking flow ใด ๆ (นอกขอบเขตรอบนี้ตาม `docs/c.md` ข้อ 5), ต้องใช้ token/session mechanism เดิมที่มีอยู่แล้ว (`src/utils/authStorage.jsx`) ห้ามสร้างระบบเก็บ token ซ้อนใหม่

## Section map จาก prototype

**Login** (ภาพ 19):
1. หัวการ์ด: "เข้าสู่ระบบ" + subtext static "เข้าสู่ระบบเพื่อจองห้องพักออนไลน์"
2. ช่อง "อีเมล" — ไอคอนซองจดหมาย, placeholder `your@gmail.com`
3. ช่อง "รหัสผ่าน" — ไอคอนแม่กุญแจ, ไอคอนรูปตา (toggle แสดง/ซ่อน) ชิดขวาในช่อง
4. checkbox "จดจำฉัน" (ซ้าย) + ลิงก์ "ลืมรหัสผ่าน?" (ขวา) แถวเดียวกัน
5. ปุ่ม "เข้าสู่ระบบ" เต็มความกว้าง สีน้ำตาลเข้ม (primary)
6. ลิงก์ท้ายการ์ด: "ยังไม่มีบัญชี?สมัครสมาชิก" → ไป `/register`

**Register** (ภาพ 20):
1. หัวการ์ด: "สมัครสมาชิก" + subtext static "สร้างบัญชีเพื่อจองห้องพักออนไลน์"
2. แถวคู่: "ชื่อ" (placeholder "ชื่อจริง") | "นามสกุล" (placeholder "นามสกุล")
3. ช่อง "เบอร์โทรศัพท์" — ไอคอนโทรศัพท์, placeholder `08xxxxxxxx`
4. ช่อง "อีเมล" — ไอคอนซองจดหมาย, placeholder `your@gmail.com`
5. ช่อง "รหัสผ่าน" — ไอคอนแม่กุญแจ, ไอคอนตา toggle
6. ช่อง "ยืนยันรหัสผ่าน" — ไอคอนแม่กุญแจ, ไอคอนตา toggle
7. ปุ่ม "สมัครสมาชิก" เต็มความกว้าง สีน้ำตาลเข้ม
8. ลิงก์ท้ายการ์ด: "มีบัญชีแล้ว?เข้าสู่ระบบ" → ไป `/login`

ทั้งสองหน้า: การ์ดสีขาวลอยกลางพื้นหลังครีม (`--color-surface-alt`), header/footer เว็บเหมือนทุกหน้า (reuse `Header`/`Footer` เดิม ไม่ต้องแก้)

## API จริงที่มีอยู่แล้ว (`docs/openapi.yaml`) — เชื่อมตรงนี้ ห้ามเดา endpoint อื่น

- `POST /api/v1/auth/register` — body `RegisterRequest {email, password, first_name, last_name, phone}` (**`additionalProperties: false` — ห้ามส่ง field `role` แถมไปเด็ดขาด จะได้ 422**) → สำเร็จ `201` คืน `AuthResult {access_token, refresh_token, user}` (**สมัครแล้ว login ให้อัตโนมัติในตัว ไม่ต้องยิง login ซ้ำ**) · `400` bad_request, `422` validation_failed (มี `error.fields` เป็น map ชื่อ field → ข้อความไทย เช่น `{email: "อีเมลนี้ถูกใช้งานแล้ว"}` โชว์ใต้ช่องนั้นตรง ๆ ได้เลย)
- `POST /api/v1/auth/login` — body `LoginRequest {email, password}` → สำเร็จ `200` คืน `AuthResult` เหมือนกัน · `401` invalid_credentials ("อีเมลหรือรหัสผ่านไม่ถูกต้อง" — ข้อความเดียวกันทั้งอีเมลผิดและรหัสผ่านผิด ห้ามพยายามแยกว่า field ไหนผิดเพราะ backend ไม่บอก) · `403` account_disabled ("บัญชีนี้ถูกปิดใช้งาน")
- validation ฝั่ง backend ที่ต้อง mirror ไว้ฝั่ง client ด้วย (กันข้อมูลไม่ผ่านแล้วค่อยรู้ตอนกด submit): `password` ยาว 8–72 ตัวอักษร, `phone` ตรง pattern `^[0-9]{9,10}$` (ตัวเลขล้วน 9–10 หลัก ไม่มีขีด/เว้นวรรค/+66 — ตรงกับ placeholder `08xxxxxxxx` ใน prototype พอดี), `first_name`/`last_name` ห้ามว่าง
- `src/api/client.jsx` (`apiClient`, `ApiError`, `NetworkError`) มีอยู่แล้ว ห้ามเขียน fetch ใหม่ตรง component — ต้องสร้าง `src/api/authApi.jsx` เป็นจุดเดียวที่เรียก 2 endpoint นี้ (ตาม pattern `branchApi.jsx`/`roomApi.jsx` เดิม)
- `src/utils/authStorage.jsx` (`setTokens`, `clearTokens`, `getAccessToken`, `isLoggedIn`) เป็น token storage เดิมที่ scaffold รอไว้แล้ว (field name `access_token`/`refresh_token` ตรงกับ `AuthResult` เป๊ะ) — เรียกใช้ตรง ๆ **ห้ามสร้างที่เก็บ token ใหม่ซ้อน**
- `POST /api/v1/auth/logout` มีจริง (body `RefreshRequest {refresh_token}`, ตอบ `204` เสมอ) — ใช้ตอนทำปุ่ม logout ใน FE-24

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement ไม่ใช่เดาเอง

- **ไม่มี endpoint "ลืมรหัสผ่าน" ใน `docs/openapi.yaml` เลย** (เช็คทั้งไฟล์แล้ว ไม่มี `forgot`/`reset-password` ใด ๆ) แต่ prototype มีลิงก์ "ลืมรหัสผ่าน?" โชว์อยู่ — **ห้ามเดา endpoint ใหม่หรือ mock flow ลืมรหัสผ่านขึ้นมาเอง** ทางเลือกที่ไม่ผิดกฎ: (ก) ให้ลิงก์นี้พาไปหน้า `/contact` ที่มีอยู่จริงแล้ว (ให้ติดต่อเจ้าหน้าที่โดยตรงแทน) หรือ (ข) แสดงลิงก์ไว้ตามภาพแต่กดแล้วไม่มีผล (disabled + tooltip "ติดต่อเจ้าหน้าที่เพื่อรีเซ็ตรหัสผ่าน") — แนะนำ (ก) เพราะยังพาไปหน้าที่ใช้งานได้จริง ไม่ใช่ dead end แต่ให้ยืนยันกับทีมก่อน implement
- **checkbox "จดจำฉัน" ไม่มี field คู่กันใน `LoginRequest`** (schema มีแค่ `email`/`password`) เป็นแค่ UI จาก prototype ไม่มีผลต่อ backend เลย — ปัจจุบัน `authStorage.jsx` ใช้ `localStorage` อยู่แล้ว (token อยู่ข้ามการปิดเบราว์เซอร์เสมอไม่ว่าจะติ๊กหรือไม่) ตัดสินใจ 2 ทาง: (ก) ใส่ checkbox ไว้เฉย ๆ ตามภาพ ไม่ผูก logic อะไร (ง่ายสุด ตรงกับสิ่งที่ backend รองรับจริงคือ "จำเสมอ") หรือ (ข) ทำให้มีผลจริงโดยตอนไม่ติ๊กให้เก็บ token ใน `sessionStorage` แทน (ต้องแก้ `authStorage.jsx` เพิ่ม parameter เลือก storage — กระทบไฟล์ที่ทุกหน้าพึ่งพา ต้อง regression test ทุกจุดที่เรียก `isLoggedIn()`) — แนะนำ (ก) ก่อนสำหรับรอบนี้ เพราะ (ข) เสี่ยงกระทบวงกว้างเกินขอบเขตที่ขอ
- **หน้า Login/Register ยังไม่มี guard กันคนที่ login อยู่แล้วเข้ามาซ้ำ** — ถ้า login สำเร็จแล้วมี user กด back หรือพิมพ์ `/login` เข้ามาตรง ๆ อีกครั้ง ควร redirect ออกไปหน้าอื่นทันที (เช่นหน้าแรก) ไม่ใช่โชว์ฟอร์ม login ซ้ำ — ไม่มีในภาพ prototype ให้เห็นชัด แต่เป็น behavior พื้นฐานที่ควรมีเพื่อไม่ให้ดูพัง ใส่ไว้ใน FE-22/FE-23 ด้วย
- **หลัง login/register สำเร็จ ควร redirect ไปที่ไหน** — ไม่มี Member Dashboard ให้ไปตาม `docs/c.md` ข้อ 5 (ห้ามสร้างรอบนี้) และปุ่ม login ปัจจุบัน (Header, GuestBookingModal) ยังไม่ได้ส่ง "จะกลับไปหน้าไหนต่อ" มาด้วย — รอบนี้ทำแบบง่ายสุดที่ไม่ผิดขอบเขต: redirect กลับหน้าแรก (`/`) เสมอหลัง login/register สำเร็จ (ยังไม่ทำ "จำหน้าที่มาจาก" — ถ้าต้องการ UX ที่ดีกว่านี้ เช่นกดจองห้อง → เด้ง login → login เสร็จกลับมาที่ห้องเดิม ต้องแตก task เพิ่มแยกต่างหาก ไม่รวมในรอบนี้)
- **Header ("เข้าสู่ระบบ"/"สมัครสมาชิก") ยังไม่มี state ตอน login แล้ว** — ตอนนี้ทั้ง 2 ปุ่มโชว์ตลอดไม่ว่าจะ login อยู่หรือไม่ (เช็คโค้ด `Header.jsx` แล้ว ไม่มีการเช็ค `isLoggedIn()` เลย) ถ้าไม่แก้ ผู้ใช้ login สำเร็จแล้วจะยังเห็นปุ่ม "เข้าสู่ระบบ" ค้างอยู่ ดูเหมือนระบบพัง prototype ไม่ได้โชว์หน้า header ตอน login แล้วให้เห็น (ภาพที่มีอยู่ทั้งหมดเป็น state ยังไม่ login) จึง**ไม่มี design ให้อ้างอิงตรง ๆ** — FE-24 เลยทำแบบขั้นต่ำสุดที่ไม่ต้องออกแบบใหม่: สลับปุ่ม 2 ปุ่มเดิมเป็นปุ่ม "ออกจากระบบ" ปุ่มเดียว (reuse class `.btn.btn-outline` เดิมเป๊ะ ไม่มี dropdown/เมนูสมาชิกใหม่ เพราะนั่นเข้าข่าย Member area ที่ห้ามทำ) ถ้าอยากได้ดีไซน์อื่นต้องขอภาพ prototype เพิ่มก่อน
- **ไอคอนซองจดหมาย/แม่กุญแจ/ตา (แสดง-ซ่อนรหัสผ่าน)/คน ที่เห็นในภาพ ยังไม่มีใน `src/components/icons/index.jsx`** (มีแค่ `IconPhone` ที่ใช้ซ้ำได้กับช่องเบอร์โทร) ต้องเพิ่มใหม่ 4 ตัว (`IconMail`, `IconLockClosed`, `IconEye`/`IconEyeOff`, `IconUser`) ตาม pattern เดิมทุกตัวในไฟล์ (stroke-based, ใช้ `base` object ร่วม, viewBox `0 0 24 24`) **ห้ามติดตั้ง icon library ใหม่** (ตรงกับเหตุผลที่ comment หัวไฟล์ icons เดิมบอกไว้)

---

**FE-21 · Auth API layer + shared form pieces**
- ทำ: สร้าง `src/api/authApi.jsx` (`register(body)`, `login(body)`, `logout(refreshToken)` — เรียกผ่าน `apiClient` ที่มีอยู่แล้ว ตาม pattern `branchApi.jsx`) · เพิ่มไอคอนที่ขาด 4 ตัวใน `src/components/icons/index.jsx` ตาม Gap ด้านบน · สร้าง `src/components/auth/` (โฟลเดอร์ใหม่ตาม `docs/c.md` ข้อ 10) เก็บ input ที่ใช้ซ้ำทั้ง 2 หน้า เช่น `PasswordInput` (ช่อง password + ปุ่มไอคอนตา toggle type text/password ในตัวเดียว ใช้ซ้ำได้ทั้ง login/register/confirm password)
- ขึ้นกับ: FE-00 (`apiClient`), `authStorage.jsx` เดิม
- DoD: `authApi.jsx` คืน error ผ่าน `ApiError`/`NetworkError` เดิมไม่ครอบ/เปลี่ยนรูปแบบเอง (ที่อื่นในโปรเจกต์ใช้ pattern นี้อยู่แล้ว) · ไอคอนใหม่ทั้ง 4 ใช้ `currentColor`/`strokeWidth` เดียวกับไอคอนเดิมในไฟล์ ไม่หลุด style · `PasswordInput` toggle แสดง/ซ่อนได้จริงตรงกับภาพ 19/20 (state ซ้าย/ขวา)

**FE-22 · หน้า Login — แทนที่ `LoginPage` placeholder**
- ทำ: ฟอร์มตาม section map (อีเมล, รหัสผ่าน + toggle, จดจำฉัน, ลืมรหัสผ่าน?, ปุ่มเข้าสู่ระบบ, ลิงก์ไป register) → validate ฝั่ง client ก่อนยิง (อีเมล format, ทั้งคู่ห้ามว่าง) → เรียก `authApi.login` → สำเร็จ: `setTokens()` + redirect ตามที่ตกลงใน Gap (`/` เป็นค่าเริ่มต้น) → ผิดพลาด: โชว์ข้อความจาก `ApiError.message` จริงเหนือปุ่ม submit (401/403 ใช้ข้อความที่ backend ส่งมาตรง ๆ ไม่เขียนเอง) → ระหว่างยิง disable ปุ่ม + โชว์ loading กันกดซ้ำ → ถ้า `isLoggedIn()` อยู่แล้วตอนเข้าหน้านี้ redirect ออกทันที (ตาม Gap)
- ขึ้นกับ: FE-21
- DoD: E2E ครบ idle/submitting/error(401 invalid_credentials, 403 account_disabled, NetworkError)/success · toggle แสดง/ซ่อนรหัสผ่านตรงภาพ 19 ทั้ง 2 state · กด "ยังไม่มีบัญชี?สมัครสมาชิก" ไป `/register` จริง · login สำเร็จแล้ว token เก็บถูกคีย์ตรงกับที่ FE-24 (header) และหน้าอื่นที่เรียก `isLoggedIn()` อ่านเจอ (ทดสอบข้าม reload หน้า)

**FE-23 · หน้า Register — แทนที่ `RegisterPage` placeholder**
- ทำ: ฟอร์มตาม section map (ชื่อ, นามสกุล, เบอร์โทร, อีเมล, รหัสผ่าน + toggle, ยืนยันรหัสผ่าน + toggle, ปุ่มสมัครสมาชิก, ลิงก์ไป login) → validate ฝั่ง client mirror กฎ backend ทั้งหมดที่ระบุไว้ในหัวข้อ API ด้านบน (ความยาว password, pattern เบอร์โทร, ชื่อ/นามสกุลห้ามว่าง) บวก "ยืนยันรหัสผ่านต้องตรงกับรหัสผ่าน" (เช็คฝั่ง client เท่านั้น ไม่มีใน backend schema) → เรียก `authApi.register` (**ห้ามส่ง field `role` เด็ดขาด**) → สำเร็จ: `setTokens()` จาก response ตรง ๆ (ไม่ต้อง login ซ้ำ) + redirect เหมือน FE-22 → error 422: โชว์ `error.fields` เป็น inline error ใต้ช่องนั้น ๆ ตรงชื่อ field ที่ backend ส่งมา ถ้าไม่มี `fields` (เช่น 400) โชว์ข้อความรวมเหนือปุ่ม → ถ้า `isLoggedIn()` อยู่แล้ว redirect ออกทันทีเหมือนกัน
- ขึ้นกับ: FE-21
- DoD: E2E ครบ idle/submitting/error(422 พร้อม field-level error เช่น "อีเมลนี้ถูกใช้งานแล้ว" ใต้ช่องอีเมลจริง, 400, NetworkError)/success · client validate ครบทุกกฎที่ backend บังคับก่อนค่อยยิง request (ลดจำนวน round-trip ที่ต้อง fail จริง) · กด "มีบัญชีแล้ว?เข้าสู่ระบบ" ไป `/login` จริง

**FE-24 · Header แสดงสถานะ login/logout**
- ทำ: `Header.jsx` เช็ค `isLoggedIn()` — login แล้วสลับปุ่ม "เข้าสู่ระบบ"/"สมัครสมาชิก" เป็นปุ่ม "ออกจากระบบ" ปุ่มเดียว (reuse `.btn.btn-outline`) กดแล้วเรียก `authApi.logout(refreshToken)` (best-effort ไม่ต้องรอผลลัพธ์นาน เพราะ backend ตอบ `204` เสมอ) → `clearTokens()` → redirect `/` เสมอ ไม่ว่า API logout จะสำเร็จหรือ fail (เพื่อไม่ให้ผู้ใช้ค้าง — token ฝั่ง client ถูกลบไปแล้วถือว่า logout สำเร็จจากมุมมอง UI)
- ขึ้นกับ: FE-21, FE-22/FE-23 (ให้มี token จริงให้ทดสอบ)
- DoD: reload หน้าใด ๆ หลัง login แล้ว header ยังโชว์สถานะ login ถูกต้อง (อ่านจาก `localStorage` ไม่ใช่ React state ล้วนที่หายตอน reload) · กด "ออกจากระบบ" แล้วปุ่มกลับเป็น 2 ปุ่มเดิมทันที และเข้าหน้าที่ต้อง login (ถ้ามี) ไม่ได้อีก

**FE-25 · Responsive + Visual QA**
- ทำ: ไล่เทียบกับ prototype ภาพ 19/20 ทีละจุดตาม checklist เดียวกับไฟล์ก่อนหน้า ทั้ง Login และ Register — การ์ดฟอร์มต้องอยู่กลางจอ ไม่ overflow แนวนอนบน mobile, แถวคู่ "ชื่อ/นามสกุล" ใน Register ต้องยุบเป็น 1 คอลัมน์บน mobile
- ขึ้นกับ: FE-22, FE-23, FE-24
- DoD: ตรวจ responsive จริงที่ 390/820/1440px (device metrics override ไม่ใช่แค่ย่อหน้าต่าง) · `npm run build` ผ่านไม่มี error/warning สำคัญ · ไม่มีไฟล์ backend ถูกแก้ (เช็ค git diff) · ตรวจ git diff ว่าไม่มี token/secret ใด ๆ ถูก commit ติดไปด้วย (เช่น .env ที่ทดสอบ login จริง)

---

# ส่วนที่ 2 — Phase FE-6 Login ของ Admin / Super Admin

อ้างอิง: `frontend/prototype/ตัวอย่าง Website v2.pdf` หน้า 39 (รูปภาพที่ 51)

| รูปภาพ | หน้า PDF | เนื้อหา |
|---|---|---|
| 51 | 39 | หน้าเข้าสู่ระบบของหัวหน้าผู้ดูแลระบบ — 2 การ์ดในภาพเดียวกันคือ state เดียวกัน (ซ้าย = ซ่อนรหัสผ่าน, ขวา = กดไอคอนตาแล้วเห็นรหัสผ่าน) ไม่ใช่ 2 หน้าคนละแบบ |
| 52 | 39 | (อยู่หน้าเดียวกันแต่**ไม่อยู่ในขอบเขต task นี้**) หน้าแดชบอร์ดหลัง login ของ Super Admin — เป็นปลายทางที่ FE-28 จะ redirect ไปหา ต้องแตก task แยกต่างหาก |

> ⚠️ **ก่อนเริ่ม implement ต้องได้ไฟเขียวขยายขอบเขตก่อน**
> `.claude/CLAUDE.md` และ `docs/c.md` ข้อ 5 ระบุชัดว่ารอบนี้ทำ **Guest เท่านั้น** และห้ามสร้างหน้า Admin /
> Super Admin (มี "Admin Login" อยู่ในรายการห้ามทำโดยตรง) เอกสารนี้เป็น **การแตกงานล่วงหน้า** ตามที่
> ผู้ใช้สั่ง ไม่ใช่การอนุมัติให้ลงมือทำ — ถ้าจะเริ่มจริงต้องแก้ขอบเขตใน `docs/c.md`/`CLAUDE.md` ให้ตรงกันก่อน
> ไม่งั้นจะขัดกับ hard rule ที่ยังมีผลอยู่

DoD ทุก task ที่ยิง API ต้องผ่าน **E2E checklist ครบ 4 สถานะ: idle → submitting (ปุ่ม disabled กันกดซ้ำ) → error (ข้อความจริงจาก backend) → success**
หน้านี้เป็นฟอร์ม ไม่ใช่หน้าดึงลิสต์ จึงไม่มี "empty state" แบบหน้าอื่น

## Section map จาก prototype (ภาพ 51)

**Header**: โลโก้ "วิเศษสุขนครคอนโด / และหอพักในเครือ" อย่างเดียว ชิดซ้าย มีเส้นคั่นใต้ header
— **ไม่มีเมนูนำทาง (หน้าหลัก/สาขาของเรา/ค้นหาห้องพัก/ติดต่อเรา) และไม่มีปุ่มเข้าสู่ระบบ/สมัครสมาชิก**
ต่างจาก `Header` ของฝั่ง Guest ที่ implement ไปแล้ว — เป็นคนละ layout กัน

**การ์ดฟอร์ม** (ลอยกลางพื้นหลังครีม เหมือนหน้า Login ฝั่ง Guest):
1. หัวการ์ด "เข้าสู่ระบบ" + subtext "เข้าสู่ระบบเพื่อจองห้องพักออนไลน์" (ดู Gap — ข้อความนี้น่าจะหลุดมาจากหน้า Guest)
2. ช่อง "อีเมล" — ไอคอนซองจดหมาย, placeholder `your@gmail.com`
3. ช่อง "รหัสผ่าน" — ไอคอนแม่กุญแจ + ไอคอนตา toggle แสดง/ซ่อน
4. checkbox "จดจำฉัน" (ซ้าย) + ลิงก์ "ลืมรหัสผ่าน?" (ขวา) แถวเดียวกัน
5. ปุ่ม "เข้าสู่ระบบ" เต็มความกว้าง สีน้ำตาลเข้ม
6. **ไม่มีลิงก์ "ยังไม่มีบัญชี? สมัครสมาชิก" ท้ายการ์ด** (ต่างจากหน้า Guest — ผู้ดูแลไม่สมัครเอง หัวหน้าผู้ดูแลเป็นคนสร้างบัญชีให้ผ่าน `POST /api/v1/superadmin/staff`)

ตรวจแล้ว: การ์ดฟอร์มหน้าตาเหมือนหน้า Login ฝั่ง Guest (ภาพ 19) ทุกจุด **ยกเว้นข้อ 6** และ header ข้างต้น
→ reuse `AuthCard` / `AuthInput` / `AuthForm.css` ที่ทำไว้แล้วใน FE-21 ได้ทั้งหมด ไม่ต้องสร้าง component ใหม่

## API จริงที่มีอยู่แล้ว (`docs/openapi.yaml`) — เชื่อมตรงนี้ ห้ามเดา endpoint อื่น

- **`POST /api/v1/auth/login` ใช้ร่วมกันทุกบทบาท** (summary ใน spec เขียนไว้ตรง ๆ ว่า "ใช้ endpoint เดียวทุกบทบาท") body `LoginRequest {email, password}` → สำเร็จ `200` คืน `AuthResult {access_token, refresh_token, user}` เหมือนหน้า Guest เป๊ะ
  **แปลว่าไม่มี endpoint login แยกสำหรับ admin — ห้ามสร้าง/เดา endpoint ใหม่** ตัว `authApi.login()` ที่ทำไว้แล้วใน FE-21 ใช้ต่อได้เลย
- `AuthResult.user.role` เป็น enum `UserRole` = `member` | `admin` | `superadmin` และ spec เขียนกำกับไว้เองว่า
  *"frontend ใช้ค่านี้ตัดสินใจว่าจะพาผู้ใช้ไปหน้าไหนหลังล็อกอิน (member → หน้าสมาชิก, admin → หน้าผู้ดูแล, superadmin → หน้าหัวหน้าผู้ดูแล)"*
  → **การ redirect ตาม role เป็นหน้าที่ของ frontend ตามสัญญา API ที่มีอยู่แล้ว ไม่ใช่การเดาเอง**
- error เหมือนหน้า Guest: `401 invalid_credentials` ("อีเมลหรือรหัสผ่านไม่ถูกต้อง" — ข้อความเดียวกันทั้งอีเมลผิด/รหัสผ่านผิด ห้ามพยายามแยก) · `403 account_disabled` ("บัญชีนี้ถูกปิดใช้งาน")
- ปลายทางหลัง login มีอยู่จริงแล้วฝั่ง backend: `GET /api/v1/admin/dashboard`, `/api/v1/admin/activity-logs` (admin) และกลุ่ม `/api/v1/superadmin/*` เช่น `/superadmin/branches`, `/superadmin/staff` (หัวหน้าผู้ดูแล) — แต่ **หน้าเว็บของปลายทางพวกนี้ยังไม่มี** (ดู Gap)
- ที่เก็บ token เดิม `src/utils/authStorage.jsx` + `useAuthState` (FE-21/FE-24) ใช้ต่อ **ห้ามสร้างระบบ auth ที่สองซ้อน** (docs/c.md ข้อ 20)

## Gap ที่เจอ — ต้องตัดสินใจก่อน implement ไม่ใช่เดาเอง

- **subtext ในภาพเขียนว่า "เข้าสู่ระบบเพื่อจองห้องพักออนไลน์"** ซึ่งเป็นข้อความของฝั่ง Guest (ผู้ดูแลไม่ได้เข้ามาจองห้อง) เกือบแน่ว่าเป็น copy-paste ค้างมาจากภาพ 19 ตอนทำ prototype — ต้องเลือก: (ก) ทำตาม prototype ตรงตัว หรือ (ข) เปลี่ยนเป็นข้อความที่ตรงบริบท เช่น "สำหรับผู้ดูแลระบบและหัวหน้าผู้ดูแลระบบ" **แนะนำ (ข) แต่ต้องให้ทีมยืนยันก่อน** เพราะขัด hard rule ข้อ 3 (prototype เป็น source of truth ด้านข้อความ)
- **prototype ไม่ได้บอก URL ของหน้านี้** ต้องเลือกเอง: `/admin/login` (แยกชัด เป็นคนละ layout คนละกลุ่มผู้ใช้ — **แนะนำอันนี้**) หรือใช้ `/login` ร่วมกับ Guest แล้วสลับ layout ตามอะไรสักอย่าง (ซับซ้อนกว่าและทำให้ header ของ Guest เพี้ยน) ต้องเคาะก่อนทำ FE-26
- **เคส role ไม่ตรงประตูที่เข้ามา** — เพราะ backend ใช้ endpoint เดียวทุกบทบาท ถ้า `member` กรอกอีเมล/รหัสผ่านถูกที่หน้า `/admin/login` backend จะตอบ `200` สำเร็จปกติ (ไม่ได้มองว่าผิด) **frontend ต้องเป็นคนตัดสินใจเอง** ว่าจะ:
  (ก) ปฏิเสธ: เคลียร์ token ที่เพิ่งได้มาทิ้ง แล้วโชว์ error "บัญชีนี้ไม่มีสิทธิ์เข้าใช้ระบบผู้ดูแล" (**แนะนำ** — ตรงกับความคาดหวังของประตูเฉพาะทาง และไม่ทำให้ member หลงอยู่ในโซน admin)
  (ข) ยอมให้ผ่านแล้ว redirect ไปโซน Guest/Member ตาม role
  ทั้งสองทางไม่มีใน prototype ต้องให้ทีมเคาะ
- **[อัปเดต 2026-09-22] "ลืมรหัสผ่าน" มี endpoint แล้ว** — `POST /api/v1/auth/forgot-password` และ
  `POST /api/v1/auth/reset-password` ถูกเพิ่มเข้า `docs/openapi.yaml` แล้ว (ตรงกับหมายเหตุใน README ว่า
  gap เดิมของฝั่ง Guest ตกไปแล้ว) แต่ **หน้าเว็บ `/forgot-password` / `/reset-password` ยังไม่มีใครทำ**
  (ยังไม่แตก task) ตอน implement FE-27 จึงยังใช้ข้อความบอกให้ติดต่อหัวหน้าผู้ดูแลไปก่อน ไม่ทำเป็นลิงก์
  ที่กดแล้วไป 404 — **เมื่อไหร่ที่ทำหน้า forgot-password เสร็จ ต้องกลับมาเปลี่ยนทั้งหน้านี้และหน้า Login
  ของ Guest (ที่ยังลิงก์ไป `/contact` อยู่) พร้อมกัน**
  ⚠ หมายเหตุตอนย้าย 2026-10-16: ข้อนี้ไม่จริงแล้ว — openapi ฉบับ 2026-09-24 ระบุว่าสองเส้นนี้ยังไม่มีในโค้ด
- ~~**"ลืมรหัสผ่าน?" ยังไม่มี endpoint รองรับ**~~ (ข้อมูลเดิม ณ ตอนแตก task — ดูข้อด้านบน) (เช็คทั้ง `docs/openapi.yaml` แล้วไม่มี `forgot`/`reset-password` ใด ๆ) เหมือน gap เดิมของหน้า Guest — แต่ทางแก้ของ Guest (ลิงก์ไป `/contact`) **ใช้กับ admin ไม่ได้** เพราะหน้าติดต่อเป็นของลูกค้า ทางเลือกที่ไม่ผิดกฎ: แสดงเป็นข้อความบอกให้ติดต่อหัวหน้าผู้ดูแลระบบ (superadmin เป็นคนจัดการบัญชี staff ผ่าน `/superadmin/staff` อยู่แล้ว) หรือซ่อนลิงก์นี้ไปเลยในหน้า admin — ต้องเคาะ
- **หน้าปลายทางหลัง login ยังไม่มีสักหน้า** — `/admin/dashboard` และหน้าของ superadmin (ภาพ 52) ยังไม่ถูกแตก task/สร้าง ดังนั้น task ชุดนี้ **จบได้แค่ "login สำเร็จแล้วพาไปหน้าปลายทางที่ถูกต้องตาม role"** ซึ่งช่วงแรกจะเป็น placeholder เท่านั้น ถ้าอยากได้ flow ที่ใช้งานได้จริงต้องแตก task หน้าแดชบอร์ด (ภาพ 52 เป็นต้นไป) ต่อ
- **checkbox "จดจำฉัน"** ไม่มี field รองรับใน `LoginRequest` เหมือนกับฝั่ง Guest — ตัดสินใจไว้แล้วในรอบ FE-22 ว่าเป็น UI เฉย ๆ ไม่ผูก logic ให้ทำเหมือนกันเพื่อความสม่ำเสมอ (ถ้าจะเปลี่ยนต้องเปลี่ยนพร้อมกันทั้งสองหน้า)

---

**FE-26 · Layout + route ของโซนผู้ดูแล**
- ทำ: สร้าง layout สำหรับหน้า auth ของผู้ดูแล — header โลโก้อย่างเดียว (ไม่มีเมนู/ปุ่ม auth) + เส้นคั่นใต้ header ตามภาพ 51 · เพิ่ม route `/admin/login` ใน `src/routes/AppRoutes.jsx` · **ห้ามแก้ `Header` ของ Guest ให้รองรับหลายโหมด** ให้แยกเป็น component ใหม่ (เช่น `components/layout/AuthHeader`) เพราะ Guest header มีเมนู/ปุ่ม auth/เมนูมือถือที่ไม่เกี่ยวกันเลย
- ขึ้นกับ: —
- DoD: เข้า `/admin/login` แล้วเห็น header โลโก้อย่างเดียวจริง (ไม่มีเมนู) · หน้า Guest ทุกหน้ายังใช้ `Header` เดิมไม่เปลี่ยน (เช็คด้วยตาที่ `/`, `/branches`, `/login`) · ไม่มี route เดิมพัง

**FE-27 · หน้า Login ผู้ดูแล/หัวหน้าผู้ดูแล — เชื่อม `POST /auth/login` จริง**
- ทำ: ฟอร์มตาม section map โดย **reuse `AuthCard` + `AuthInput` + `AuthForm.css` จาก FE-21 ทั้งหมด** (ต่างจากหน้า Guest แค่ไม่มีลิงก์สมัครสมาชิกท้ายการ์ด และข้อความ subtext ตามที่เคาะใน Gap) → validate ฝั่ง client (อีเมล format, ทั้งคู่ห้ามว่าง) ด้วย `validateLogin` เดิม → เรียก `authApi.login()` เดิม → ระหว่างยิง disable ปุ่ม + โชว์ loading → error โชว์ข้อความจาก `ApiError.message` จริงเหนือปุ่ม (401/403 ใช้ข้อความ backend ตรง ๆ ห้ามเขียนเอง)
- ขึ้นกับ: FE-26
- DoD: E2E ครบ idle/submitting/error(401 invalid_credentials, 403 account_disabled, NetworkError)/success · toggle แสดง/ซ่อนรหัสผ่านตรงกับภาพ 51 ทั้ง 2 state · ไม่มีลิงก์ "สมัครสมาชิก" ในหน้านี้ · ยืนยันว่าไม่ได้สร้าง `authApi`/ที่เก็บ token ชุดใหม่ (ใช้ของเดิมล้วน)

**FE-28 · Redirect ตาม role + กันบัญชีผิดสิทธิ์ (route guard)**
- ทำ: หลัง login สำเร็จ อ่าน `user.role` จาก `AuthResult` แล้วพาไปปลายทางตามสัญญาใน spec (`admin` → หน้าผู้ดูแล, `superadmin` → หน้าหัวหน้าผู้ดูแล) · เคส `member` ทำตามที่เคาะใน Gap (แนะนำ: เคลียร์ token + โชว์ error ว่าไม่มีสิทธิ์) · สร้าง guard สำหรับ route โซนผู้ดูแล (เช่น `RequireRole`) ที่เด้งกลับ `/admin/login` เมื่อยังไม่ login หรือ role ไม่ถึง · เก็บ `user.role` ไว้ให้ component อื่นอ่านได้ (ต่อยอดจาก `authStorage`/`useAuthState` เดิม **ห้ามสร้าง store ใหม่**)
- ขึ้นกับ: FE-27
- DoD: login ด้วยบัญชี `admin` จริงจาก backend แล้วไปปลายทางของ admin · บัญชี `superadmin` ไปปลายทางของ superadmin · บัญชี `member` ไม่หลุดเข้าโซนผู้ดูแล (พฤติกรรมตามที่เคาะ) · เข้า URL ของโซนผู้ดูแลตรง ๆ ทั้งที่ยังไม่ login ต้องเด้งไป `/admin/login` · reload หน้าแล้วสถานะ login/role ยังถูกต้อง (อ่านจาก storage ไม่ใช่ state ที่หายตอน reload)

**FE-29 · Responsive + Visual QA**
- ทำ: ไล่เทียบกับ prototype ภาพ 51 ทีละจุดตาม checklist เดียวกับไฟล์ก่อนหน้า — การ์ดฟอร์มอยู่กลางจอ ไม่ overflow แนวนอนบน mobile, header โลโก้อย่างเดียวไม่เพี้ยนตอนจอแคบ
- ขึ้นกับ: FE-26, FE-27, FE-28
- DoD: ตรวจ responsive จริงที่ 390/820/1440px (device metrics override ไม่ใช่แค่ย่อหน้าต่าง) · `npm run build` ผ่านไม่มี error/warning สำคัญ · ไม่มีไฟล์ backend ถูกแก้ (เช็ค git diff) · ไม่มี token/รหัสผ่านของบัญชีทดสอบหลุดเข้า git
