-- คำนำหน้าชื่อของทุกบัญชี (AC-1, AC-18, AC-24, AC-29)
--
-- เก็บเป็นรหัสภาษาอังกฤษแบบเดียวกับ role / stay_type หน้าเว็บแปลงเป็นภาษาไทยเอง
--   mr = นาย · mrs = นาง · miss = นางสาว · unspecified = ไม่ระบุ
--   '' = ยังไม่ได้เลือก มีได้เฉพาะบัญชีที่มีอยู่ก่อน migration นี้ และบัญชีที่สมัครผ่าน Google/Facebook
--
-- ฐานข้อมูลบังคับรายการค่าเอง โค้ดฝั่งโปรแกรมพลาดก็ใส่ค่าอื่นไม่ได้
-- ส่วน "สมัครแล้วต้องเลือก" และ "แก้แล้วกลับเป็นค่าว่างไม่ได้" บังคับที่ service
-- เพราะ DB แยกไม่ออกว่าแถวที่เป็นค่าว่างมาจากบัญชีเก่าหรือจากการสมัครใหม่
ALTER TABLE users
    ADD COLUMN name_prefix TEXT NOT NULL DEFAULT '',
    ADD CONSTRAINT users_name_prefix_known
        CHECK (name_prefix IN ('', 'mr', 'mrs', 'miss', 'unspecified'));
