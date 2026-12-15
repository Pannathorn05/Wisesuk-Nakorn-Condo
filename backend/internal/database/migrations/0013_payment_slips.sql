-- AC-17: สลิปโอนเงินเก็บในฐานข้อมูล และเปิดดูได้เฉพาะผู้มีสิทธิ์ (T-52)
--
-- แยกจากตาราง assets โดยตั้งใจ: assets เสิร์ฟผ่าน GET /files/:id แบบสาธารณะ และแถวหนึ่งถูกใช้ร่วมกันได้
-- ส่วนสลิปมีชื่อและเลขบัญชีจริงของลูกค้า ต้องเปิดผ่าน GET /bookings/{id}/payments/{pid}/slip ที่ตรวจสิทธิ์เท่านั้น
--
-- หนึ่งการแจ้งชำระมีสลิปเดียว (payment_id เป็น primary key) · ลบการแจ้งชำระแล้วสลิปหายตาม
-- ใส่ในธุรกรรมเดียวกับแถว payments หลังตรวจใบจองผ่านแล้ว คำขอที่ถูกปฏิเสธจึงไม่ทิ้งสลิปกำพร้า (AC-9)
--
-- การแจ้งชำระก่อน migration นี้ไม่มีแถวที่นี่ (สลิปเดิมเป็นไฟล์บนดิสก์ ซึ่งบน production หายทุกครั้งที่ deploy)
CREATE TABLE payment_slips (
    payment_id    BIGINT      PRIMARY KEY REFERENCES payments(id) ON DELETE CASCADE,
    content_type  TEXT        NOT NULL,
    size_bytes    BIGINT      NOT NULL,
    data          BYTEA       NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

    CONSTRAINT payment_slips_image_type CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
    CONSTRAINT payment_slips_not_empty  CHECK (size_bytes > 0),
    CONSTRAINT payment_slips_size_match CHECK (octet_length(data) = size_bytes)
);
