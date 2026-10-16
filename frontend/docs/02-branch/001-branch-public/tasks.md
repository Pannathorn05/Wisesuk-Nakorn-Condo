# Tasks: Branch public (หน้าเว็บ)

กติกาทุก task และคำสั่งใน DoD ดู [README ของ frontend/docs](../../README.md#กติกาทุก-task-หน้าเว็บ) · task ระบบหลังบ้านของ feature นี้ (T-44) อยู่ที่ [backend/docs](../../../../backend/docs/02-branch/001-branch-public/tasks.md)
รายละเอียดทุก task อยู่ใน [tasks/FRONTEND.md](tasks/FRONTEND.md)

## รายการ
รูปแบบ: เลข · ประเภท · ชื่อ · AC · ขึ้นกับ · สถานะ

หน้าแรก (prototype หน้า 1 ภาพ 1–2)
- FE-02 · Implement · Hero Section · AC-32 · FE-00 · ✅ เสร็จ 2026-08-15
- FE-03 · Implement · Facilities strip · AC-32 · — · ✅ เสร็จ 2026-08-15
- FE-04 · Implement · Section "สาขาของเรา" · AC-32 · FE-00 · ✅ เสร็จ 2026-08-15
- FE-05 · Implement · Section "ประเภทห้องพัก" · AC-32 · FE-04 · ✅ เสร็จ 2026-08-15
- FE-06 · Implement · CTA "พร้อมจองห้องพักแล้วหรือยัง?" · AC-32 · — · ⚠️ เสร็จแต่ไม่สลับทันทีตอน logout (ดู backlog)
- FE-07 · Implement · Responsive + Visual QA · AC-32 · FE-02–FE-06 · ✅ เสร็จ 2026-08-15

หน้าสาขา (prototype หน้า 2–8 ภาพ 3–12)
- FE-08 · Implement · ไอคอนสิ่งอำนวยความสะดวก + route แผนที่ · AC-33 · FE-00 · ✅ เสร็จ 2026-08-15
- FE-09 · Implement · หน้ารวมสาขา · AC-33 · FE-08 · ✅ เสร็จ 2026-08-15
- FE-10 · Implement · หน้ารายละเอียดสาขา · AC-33 · FE-08, FE-09 · ✅ เสร็จ 2026-08-15
- FE-11 · Implement · สถานที่ใกล้เคียง · AC-33 · FE-10 · ✅ เสร็จ 2026-08-15
- FE-12 · Implement · แท็บแผนที่ + deep-link · AC-33 · FE-10 · ✅ เสร็จ 2026-08-15
- FE-13 · Implement · Responsive + Visual QA · AC-33 · FE-09–FE-12 · ✅ เสร็จ 2026-08-15

ติดต่อเรา (prototype หน้า 13 ภาพ 18)
- FE-19 · Implement · หน้าติดต่อเรา · AC-35 · FE-00, FE-08, FE-12 · ✅ เสร็จ (ต้นฉบับไม่บันทึกวันที่)
- FE-20 · Implement · Responsive + Visual QA · AC-35 · FE-19 · ✅ เสร็จ (ต้นฉบับไม่บันทึกวันที่)

FE-00 (API client) และ FE-01 (Header + Footer ที่ AC-35 อ้างถึง) อยู่ที่ [00-walking-skeleton](../../00-walking-skeleton/001-platform-foundation/tasks.md)

## ตรวจความครบถ้วนกับ spec (ตรวจโค้ด 2026-10-16)
- AC-32 ปุ่มท้ายหน้าเปลี่ยนตามการล็อกอิน → เปลี่ยนเฉพาะตอนโหลดหน้า ยังไม่มี task (backlog)
- AC-33 [ช่องว่าง] "มีลิฟต์" ผูก elevator → ยังไม่มี task (backlog F-M3) · แกลเลอรีและพิกัดเขียนไว้ในหน้าเว็บ → ยังไม่มี task (backlog F-M1, F-M5) · ข้อความเงินประกันคงที่ → ยังไม่มี task (backlog F-M4)
