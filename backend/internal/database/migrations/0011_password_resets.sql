-- AC-23: ลืมรหัสผ่าน — member ขอรหัส OTP 6 หลักทางอีเมลแล้วตั้งรหัสใหม่เอง (T-20)
--
-- กฎที่ฐานข้อมูลบังคับเอง ไม่พึ่งโค้ดฝั่งโปรแกรมอย่างเดียว:
--   - หนึ่งบัญชีมีรหัสที่ยังใช้ได้ทีละ 1 ใบ (uq_password_resets_active)
--     ขอรหัสใหม่ต้องตั้ง invalidated_at ให้ใบเก่าในธุรกรรมเดียวกันก่อน ไม่งั้นใส่ใบใหม่ไม่ได้
--     ใบที่หมดอายุแต่ยังไม่ถูกปิดก็นับเป็นใบค้าง (now() ใช้ใน index ไม่ได้) จึงต้องปิดเสมอตอนขอใหม่
--   - กรอกรหัสผิดได้ไม่เกิน 5 ครั้ง และครบ 5 แล้วต้องถูกปิด — รหัส 6 หลักเดาได้ถ้าไม่จำกัด
--   - ใบหนึ่งจบได้ทางเดียว: ใช้แล้ว (used_at) หรือถูกปิด (invalidated_at) ไม่ใช่ทั้งคู่
--
-- code_hash เก็บ HMAC-SHA256 ของรหัสด้วย PASSWORD_RESET_SECRET ไม่เก็บรหัสจริง
-- (SHA-256 เปล่าไม่พอ เพราะรหัสมีแค่ล้านแบบ ไล่หาจาก hash ได้ทันทีถ้าฐานข้อมูลรั่ว)
CREATE TABLE password_resets (
    id               BIGSERIAL   PRIMARY KEY,
    user_id          BIGINT      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code_hash        TEXT        NOT NULL,
    expires_at       TIMESTAMPTZ NOT NULL,
    used_at          TIMESTAMPTZ,
    invalidated_at   TIMESTAMPTZ,
    failed_attempts  INT         NOT NULL DEFAULT 0,
    requested_ip     TEXT        NOT NULL DEFAULT '',
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT password_resets_code_hash_present   CHECK (code_hash <> ''),
    CONSTRAINT password_resets_expiry_after_create CHECK (expires_at > created_at),
    CONSTRAINT password_resets_attempts_range      CHECK (failed_attempts BETWEEN 0 AND 5),
    CONSTRAINT password_resets_locked_when_maxed   CHECK (failed_attempts < 5 OR invalidated_at IS NOT NULL),
    CONSTRAINT password_resets_single_outcome      CHECK (used_at IS NULL OR invalidated_at IS NULL)
);

CREATE UNIQUE INDEX uq_password_resets_active
    ON password_resets (user_id)
    WHERE used_at IS NULL AND invalidated_at IS NULL;

-- นับคำขอรายชั่วโมงต่อบัญชี (เกิน 5 → ไม่ส่งอีเมล)
CREATE INDEX idx_password_resets_user_time ON password_resets (user_id, created_at);

-- ตัวนับคำขอต่อ IP (เกิน 20/ชม. → 429) ต้องนับอีเมลที่ไม่มีบัญชีด้วย จึงแยกตารางและไม่มี foreign key
-- ไป users แบบเดียวกับ login_attempts (0008) ไม่งั้นผู้โจมตีแยกออกได้ว่าอีเมลไหนมีบัญชี
CREATE TABLE password_reset_requests (
    id          BIGSERIAL   PRIMARY KEY,
    email       TEXT        NOT NULL,   -- ตัวพิมพ์เล็กเสมอ เหมือน users.email
    ip          TEXT        NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_password_reset_requests_ip   ON password_reset_requests (ip, created_at);
-- ใช้ตอนลบแถวที่เก่ากว่าหน้าต่างเวลา
CREATE INDEX idx_password_reset_requests_time ON password_reset_requests (created_at);
