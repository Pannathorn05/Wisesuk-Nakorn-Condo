# 00 Walking skeleton (ระบบหลังบ้าน)

ระบบเวอร์ชันบางที่สุดที่ต่อสายครบทุกชั้นและรันได้จริง: หน้าเว็บ React → API client → Gin API → PostgreSQL
พร้อม build รันด้วย Docker Compose และมีเทสรันได้ · feature ในกลุ่ม 01–05 คือการเติมเนื้อลงบนโครงนี้

กลุ่มนี้เก็บของกลางที่ทุก module ใช้ร่วม ไม่ผูกกับเรื่องธุรกิจใดเรื่องหนึ่ง · ฝั่งหน้าเว็บของกลุ่มนี้อยู่ที่ [frontend/docs/00-walking-skeleton](../../../frontend/docs/00-walking-skeleton/README.md)

## feature

| feature | ครอบอะไร | AC |
|---|---|---|
| [001-platform-foundation](001-platform-foundation/) | ความทนทาน, รูปแบบ error, เวลา, seed และการตั้งค่า, เอกสาร | 15, 21, 22, ข้อมูลตั้งต้น |

## ขอบเขตโค้ด
`internal/httpx`, `internal/middleware`, `internal/config`, `internal/storage`, `internal/shared/access`, `internal/database`, `internal/routes`, `cmd/seed`, `docker-compose.yml`, `.env.example`, `.gitignore`
