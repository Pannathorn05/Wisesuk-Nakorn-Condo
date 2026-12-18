# Wisesuk Nakorn Condo

ระบบจองห้องพักออนไลน์ของหอพักวิเศษสุขนครคอนโดและหอพักในเครือ (หลายสาขา)
ลูกค้าค้นหาห้อง จอง และแจ้งชำระเงินได้เองบนเว็บ ส่วนผู้ดูแลจัดการการจอง ห้อง และสาขาจากหน้าหลังบ้าน

## ผู้ใช้ 4 ระดับ

| ระดับ | ทำอะไรได้ |
|---|---|
| Guest | ดูสาขา ค้นหาห้อง ดูข้อมูลติดต่อ |
| Member | จองห้อง แนบสลิปชำระเงิน ดูการจองของตัวเอง แก้โปรไฟล์และรูปโปรไฟล์ |
| Admin | จัดการการจอง ห้อง ข้อมูลสาขา และดูรายชื่อสมาชิก **เฉพาะสาขาของตัวเอง** |
| Super Admin | ดูทุกสาขา เพิ่มหรือแก้สาขา จัดการบัญชีผู้ดูแล ดูประวัติการใช้งานทั้งระบบ |

กฎหลักของระบบ
- Admin หนึ่งคนดูแลได้สาขาเดียว และหนึ่งสาขามี Admin ได้คนเดียว ทั้งระบบมี Super Admin ได้คนเดียว
- ห้องหนึ่งห้องมีการจองรายเดือนที่ยังไม่จบได้ทีละหนึ่งใบ
- จองรายวันคิดเงินเป็นราคาห้อง × จำนวนคืน ส่วนจองรายเดือนเก็บแค่ค่าทำสัญญาตอนจอง

## เทคโนโลยี

| ส่วน | ใช้อะไร |
|---|---|
| หน้าเว็บ | React 19 (Create React App), React Router 6 |
| ระบบหลังบ้าน | Go 1.26, Gin, pgx v5 (เขียน SQL เอง ไม่ใช้ ORM) |
| ฐานข้อมูล | PostgreSQL 16 |
| รันระบบ | Docker Compose: `api`, `db`, `pgadmin`, `mailpit`, `seed` |
| สัญญา API | [`docs/openapi.yaml`](docs/openapi.yaml) เป็นแหล่งข้อมูลจริงที่เดียว |

## โครงสร้าง repo

```
backend/            ระบบหลังบ้าน (Go) + docker-compose.yml
  cmd/api/          จุดเริ่มของ API
  cmd/seed/         ใส่ข้อมูลตั้งต้น (3 สาขา + บัญชีผู้ดูแล)
  internal/         module ต่าง ๆ, ฐานข้อมูลและ migration, auth, middleware
  docs/             spec · plan · task ของระบบหลังบ้าน แยกตาม feature
frontend/           หน้าเว็บ (React)
  src/front-office/ หน้าของลูกค้าและสมาชิก
  src/pages/        หน้าหลังบ้านของ admin และ superadmin
  docs/             spec · plan · task ของหน้าเว็บ แยกตาม feature
docs/openapi.yaml   สัญญา API (ไฟล์อื่นใน docs/ เป็นต้นฉบับเดิม ไม่อัปเดตแล้ว)
```

ก่อนเริ่มทำงาน อ่าน [`backend/README.md`](backend/README.md) (สถาปัตยกรรมและตาราง endpoint), [`backend/docs/README.md`](backend/docs/README.md) และ [`frontend/docs/README.md`](frontend/docs/README.md)

## เริ่มใช้งานบนเครื่อง

ต้องมี Docker (พร้อม Docker Compose) และ Node.js

### 1. ระบบหลังบ้าน

```bash
cd backend
cp .env.example .env              # แล้วเติมค่าใน .env
docker compose up -d --build      # รัน api, db, pgadmin, mailpit
docker compose run --rm seed      # ใส่ข้อมูลตั้งต้น (รันครั้งแรกครั้งเดียว)
```

| บริการ | ที่อยู่ |
|---|---|
| API | http://localhost:8080/api/v1 |
| pgAdmin | http://localhost:5050 |
| Mailpit (อ่านอีเมลที่ระบบส่ง เช่นรหัสลืมรหัสผ่าน) | http://localhost:8025 |

บัญชีผู้ดูแลที่ได้จากการ seed คือ `super@wisetsuk.com`, `adminpracha@wisetsuk.com`, `adminbangkae@wisetsuk.com`, `admincharoenkrung@wisetsuk.com` รหัสผ่านอยู่ที่ `SEED_DEFAULT_PASSWORD` ใน `backend/.env`

### 2. หน้าเว็บ

```bash
cd frontend
cp .env.example .env              # ค่าเริ่มต้นชี้ไปที่ API บน localhost:8080 แล้ว
npm install
npm start                         # เปิด http://localhost:3000
```

ถ้ายังไม่ตั้ง `REACT_APP_BANK_*` ใน `frontend/.env` หน้าชำระเงินจะไม่แสดงเลขบัญชี และบอกให้ติดต่อสาขาแทน

### คำสั่งที่ใช้บ่อย

| ทำอะไร | คำสั่ง |
|---|---|
| rebuild เฉพาะ API (ข้อมูลใน DB ไม่หาย) | `cd backend && docker compose up -d --build api` |
| ดู log ของ API | `cd backend && docker compose logs -f api` |
| ตรวจโค้ด backend | `cd backend && gofmt -l . && go build ./... && go vet ./...` |
| เทสหน้าเว็บ | `cd frontend && npm test -- --watchAll=false` |
| build หน้าเว็บ (warning นับเป็น error) | `cd frontend && CI=true npm run build` |
| lint หน้าเว็บ | `cd frontend && npx eslint src/` |

> ⚠️ ห้ามรัน `docker compose down -v` โดยไม่ถามทีมก่อน คำสั่งนี้ลบข้อมูลในฐานข้อมูลทั้งหมด

## วิธีทำงานร่วมกัน

```
frontend ─┐
          ├─► dev ─► main (เฉพาะตอน deploy)
backend  ─┘
```

- งานหน้าเว็บทำใน branch `frontend` ส่วนงานระบบหลังบ้านทำใน branch `backend`
- เปิด PR เข้า `dev` ซึ่งเป็น branch รวมงาน และ merge `dev` เข้า `main` เฉพาะตอน deploy ขึ้น server
- ดึงงานของเพื่อนด้วย `git pull --no-rebase origin dev` ห้าม rebase หรือ force-push branch ที่ push ไปแล้ว
- ชื่อ commit ใช้รูปแบบ `type(scope): ...` เช่น `feat(profile): ...`, `fix(admin-bookings): ...`, `docs(frontend): ...`
- ถ้าจะเปลี่ยน API ให้แก้ `docs/openapi.yaml` และตาราง endpoint ใน `backend/README.md` ก่อน แล้วแจ้งทีม
- ห้าม commit ไฟล์ `.env` และไฟล์สลิปใน `backend/uploads/`
