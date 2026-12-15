package storage

import (
	"github.com/gin-gonic/gin"
)

// ParseMultipart อ่าน multipart form พร้อมจำกัดขนาด body ตามเพดานของ store นี้ (ดู ParseMultipart ระดับ package)
func (s *LocalStore) ParseMultipart(c *gin.Context) error {
	return ParseMultipart(c, s.maxBytes)
}
