package storage

import (
	"io"
	"mime/multipart"
	"net/http"

	"github.com/gin-gonic/gin"

	"backend/internal/httpx"
)

// Image คือไฟล์รูปที่ตรวจแล้ว: ชนิดดูจากเนื้อไฟล์จริง (JPG/PNG/WEBP) และขนาดไม่เกินเพดาน
// อยู่ในหน่วยความจำ ผู้เรียกเลือกเองว่าจะเก็บที่ไหน (assets สาธารณะ หรือตารางที่ตรวจสิทธิ์อย่างสลิป)
type Image struct {
	ContentType string
	Data        []byte
}

// ParseMultipart อ่าน multipart form พร้อมจำกัดขนาด body
//
// เผื่อ overhead ของ multipart boundary ไว้นอกเหนือจากเพดานขนาดไฟล์
// เพื่อให้ไฟล์ที่ขนาดพอดีเพดานยังอัปโหลดผ่าน
func ParseMultipart(c *gin.Context, maxBytes int64) error {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBytes+formOverhead)
	if err := c.Request.ParseMultipartForm(maxBytes); err != nil {
		return httpx.BadRequest("ไฟล์มีขนาดใหญ่เกินกำหนด หรือรูปแบบฟอร์มไม่ถูกต้อง").Wrap(err)
	}
	return nil
}

// ReadImage อ่านไฟล์รูปจาก multipart field เดียว · ไม่แนบ ไม่ใช่รูป หรือใหญ่เกิน → 400
func ReadImage(c *gin.Context, field string, maxBytes int64) (*Image, error) {
	header, err := c.FormFile(field)
	if err != nil {
		return nil, httpx.BadRequest("กรุณาแนบไฟล์ในช่อง " + field).Wrap(err)
	}
	file, err := header.Open()
	if err != nil {
		return nil, httpx.BadRequest("เปิดไฟล์ที่แนบมาไม่สำเร็จ").Wrap(err)
	}
	defer file.Close()
	return readImage(file, header, maxBytes)
}

func readImage(file multipart.File, header *multipart.FileHeader, maxBytes int64) (*Image, error) {
	if header.Size > maxBytes {
		return nil, errTooLarge(maxBytes)
	}
	contentType, _, err := sniffType(file)
	if err != nil {
		return nil, err
	}
	// อ่านเกินเพดาน 1 ไบต์เพื่อแยก "พอดีเพดาน" ออกจาก "เกินเพดานแต่ header โกหกขนาดมา"
	data, err := io.ReadAll(io.LimitReader(file, maxBytes+1))
	if err != nil {
		return nil, httpx.BadRequest("อ่านไฟล์ไม่สำเร็จ").Wrap(err)
	}
	if int64(len(data)) > maxBytes {
		return nil, errTooLarge(maxBytes)
	}
	return &Image{ContentType: contentType, Data: data}, nil
}
