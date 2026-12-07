-- activity log ละเอียดขึ้น (AC-13 แก้ 2026-10-22)
--
-- user_agent / request_id: บอกได้ว่าทำจากเครื่องไหน และโยงกับ log ของ server ผ่าน X-Request-ID
-- จำกัดความยาวที่ DB ด้วย เพราะทั้งสองค่ามาจาก header ที่ client เขียนเองได้
ALTER TABLE activity_logs
    ADD COLUMN user_agent TEXT NOT NULL DEFAULT '',
    ADD COLUMN request_id TEXT NOT NULL DEFAULT '',
    ADD CONSTRAINT activity_logs_user_agent_len CHECK (char_length(user_agent) <= 512),
    ADD CONSTRAINT activity_logs_request_id_len CHECK (char_length(request_id) <= 128);

-- auth.login_failed ด้วยอีเมลที่ไม่มีในระบบ ไม่มีผู้กระทำจริง จึงไม่มีบทบาท
-- กฎ: บทบาทว่างได้เฉพาะการกระทำนี้ ที่อื่นยังต้องรู้เสมอว่าใครทำ
ALTER TABLE activity_logs
    ALTER COLUMN actor_role DROP NOT NULL,
    ADD CONSTRAINT activity_logs_role_required
        CHECK (actor_role IS NOT NULL OR action = 'auth.login_failed');
