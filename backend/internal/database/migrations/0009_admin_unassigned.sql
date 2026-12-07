-- ให้ admin อยู่ในสถานะ "ยังไม่ได้กำหนดสาขา" ได้ (AC-53)
--
-- ของเดิม CHECK admin_requires_branch บังคับให้ admin มีสาขาเสมอ จะเปลี่ยนผู้ดูแลสาขาจึงต้อง
-- ลบคนเก่าทิ้ง และสลับผู้ดูแลระหว่างสองสาขาไม่ได้เลย เพราะไม่มีที่ให้พักคนใดคนหนึ่งไว้
--
-- กฎใหม่: admin ผูกได้ไม่เกิน 1 สาขา (NULL ได้) ส่วน member/superadmin ยังห้ามมีสาขาเหมือนเดิม
-- admin ที่ไม่มีสาขาใช้งานไม่ได้ — กันไว้ที่ล็อกอิน การหมุน token และ middleware
-- ส่วน "1 สาขามี admin คนเดียว" ยังเป็น uq_admin_per_branch ตัวเดิม (NULL ไม่ชนกัน)

ALTER TABLE users DROP CONSTRAINT admin_requires_branch;

ALTER TABLE users ADD CONSTRAINT users_branch_only_for_admin
    CHECK (role = 'admin' OR branch_id IS NULL);
