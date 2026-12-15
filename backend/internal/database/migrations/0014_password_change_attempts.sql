-- AC-29: เพดานการกรอกรหัสผ่านเดิมผิดที่ POST /me/password
--
-- คนที่ได้ access token ไป (เช่นเครื่องสาธารณะที่ลืมออกจากระบบ) ต้องไล่เดารหัสเดิมไม่ได้เรื่อย ๆ
-- เพราะเดาถูกแล้วตั้งรหัสใหม่ได้ทันที และการเปลี่ยนรหัสเตะ session ของเจ้าของออกหมด = ยึดบัญชีถาวร
--
-- นับต่อบัญชี (user_id) ไม่ใช่ต่อ IP ต่างจาก login_attempts (0008) เพราะผู้เรียกช่องทางนี้ล็อกอินแล้ว
-- เปลี่ยน IP ได้ง่าย และคนนอกที่ไม่มี token ของบัญชีนั้นก็มาทำให้บัญชีโดนล็อกไม่ได้
-- ip เก็บไว้ดูย้อนหลังเท่านั้น ไม่ได้ใช้นับ
--
-- เก็บเฉพาะครั้งที่รหัสเดิมผิด · เปลี่ยนรหัสสำเร็จจะล้างแถวของบัญชีนั้น · แถวที่เก่ากว่าหน้าต่างเวลา
-- ถูกลบตอนบันทึกครั้งใหม่ · ลบบัญชีแล้วแถวหายตาม
CREATE TABLE password_change_attempts (
    id          BIGSERIAL   PRIMARY KEY,
    user_id     BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    ip          TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- query นับกรองด้วย user_id + ช่วงเวลา
CREATE INDEX idx_password_change_attempts_user ON password_change_attempts (user_id, created_at);
-- ใช้ตอนลบแถวที่หมดอายุ
CREATE INDEX idx_password_change_attempts_time ON password_change_attempts (created_at);
