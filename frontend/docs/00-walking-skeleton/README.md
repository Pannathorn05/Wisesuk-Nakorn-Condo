# 00 Walking skeleton (หน้าเว็บ)

ระบบเวอร์ชันบางที่สุดที่ต่อสายครบทุกชั้นและรันได้จริง: หน้าเว็บ React → API client → Gin API → PostgreSQL
feature ในกลุ่ม 01–05 คือการเติมเนื้อลงบนโครงนี้

กลุ่มนี้เก็บของกลางที่ทุกหน้าใช้ร่วม ไม่ผูกกับเรื่องธุรกิจใดเรื่องหนึ่ง · ฝั่งระบบหลังบ้านของกลุ่มนี้อยู่ที่ [backend/docs/00-walking-skeleton](../../../backend/docs/00-walking-skeleton/README.md)

## feature

| feature | ครอบอะไร | AC |
|---|---|---|
| [001-platform-foundation](001-platform-foundation/) | การคุยกับระบบหลังบ้าน, routing และ layout, component กลาง, สถานะการโหลด | 30, 31, 42 |

## ขอบเขตโค้ด
`src/api/`, `src/routes/AppRoutes.jsx`, `src/hooks/useAsync.jsx`, `src/components/common/`, `src/components/layout/`, `src/components/icons/`, `src/components/auth/`, `src/components/admin/`, `src/front-office/layout/`, `src/front-office/shared/`
