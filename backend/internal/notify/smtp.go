package notify

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/tls"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"mime"
	"net"
	"net/mail"
	"net/smtp"
	"strconv"
	"strings"
	"time"
)

// SMTPConfig มาจาก env SMTP_* (ดู config)
type SMTPConfig struct {
	Host     string
	Port     int
	Username string // ว่าง = ไม่ยืนยันตัวตน (เช่น mailpit)
	Password string
	From     string // "ชื่อ <ที่อยู่>" หรือที่อยู่ล้วน
	// TLS: starttls = เชื่อมแบบธรรมดาแล้วยกระดับ (พอร์ต 587) · tls = TLS ตั้งแต่ต้น (พอร์ต 465)
	// · none = ไม่เข้ารหัส ใช้กับ mailpit ในเครื่องเท่านั้น
	TLS string
}

type SMTPMailer struct {
	cfg     SMTPConfig
	timeout time.Duration
}

func NewSMTPMailer(cfg SMTPConfig) *SMTPMailer {
	return &SMTPMailer{cfg: cfg, timeout: 15 * time.Second}
}

func (m *SMTPMailer) Send(ctx context.Context, msg Message) error {
	from, err := mail.ParseAddress(m.cfg.From)
	if err != nil {
		return fmt.Errorf("notify: SMTP_FROM ไม่ใช่ที่อยู่อีเมล: %w", err)
	}
	// ParseAddress ปฏิเสธ CR/LF อยู่แล้ว จึงกันการแทรก header เช่น "\r\nBcc: ..." ได้ในตัว
	to, err := mail.ParseAddress(msg.To)
	if err != nil {
		return fmt.Errorf("notify: ที่อยู่ผู้รับไม่ถูกต้อง: %w", err)
	}
	if strings.ContainsAny(msg.Subject, "\r\n") {
		return errors.New("notify: หัวเรื่องมีการขึ้นบรรทัดใหม่")
	}

	body, err := buildMessage(from, to, msg)
	if err != nil {
		return err
	}

	deadline := time.Now().Add(m.timeout)
	if d, ok := ctx.Deadline(); ok && d.Before(deadline) {
		deadline = d
	}
	addr := net.JoinHostPort(m.cfg.Host, strconv.Itoa(m.cfg.Port))
	dialer := &net.Dialer{Deadline: deadline}

	var conn net.Conn
	if m.cfg.TLS == "tls" {
		conn, err = tls.DialWithDialer(dialer, "tcp", addr, &tls.Config{ServerName: m.cfg.Host})
	} else {
		conn, err = dialer.DialContext(ctx, "tcp", addr)
	}
	if err != nil {
		return fmt.Errorf("notify: เชื่อมต่อ SMTP %s ไม่ได้: %w", addr, err)
	}
	_ = conn.SetDeadline(deadline)

	c, err := smtp.NewClient(conn, m.cfg.Host)
	if err != nil {
		_ = conn.Close()
		return fmt.Errorf("notify: เริ่มคุยกับ SMTP ไม่ได้: %w", err)
	}
	defer c.Close()

	if m.cfg.TLS == "starttls" {
		if ok, _ := c.Extension("STARTTLS"); !ok {
			return errors.New("notify: เซิร์ฟเวอร์ไม่รองรับ STARTTLS (ตั้ง SMTP_TLS ให้ตรงกับผู้ให้บริการ)")
		}
		if err := c.StartTLS(&tls.Config{ServerName: m.cfg.Host}); err != nil {
			return fmt.Errorf("notify: STARTTLS: %w", err)
		}
	}
	if m.cfg.Username != "" {
		// PlainAuth ส่งรหัสผ่านเฉพาะบนช่องที่เข้ารหัสแล้ว (หรือ localhost) — net/smtp ตรวจให้เอง
		if err := c.Auth(smtp.PlainAuth("", m.cfg.Username, m.cfg.Password, m.cfg.Host)); err != nil {
			return fmt.Errorf("notify: ยืนยันตัวตน SMTP ไม่ผ่าน: %w", err)
		}
	}
	if err := c.Mail(from.Address); err != nil {
		return fmt.Errorf("notify: MAIL FROM: %w", err)
	}
	if err := c.Rcpt(to.Address); err != nil {
		return fmt.Errorf("notify: RCPT TO: %w", err)
	}
	w, err := c.Data()
	if err != nil {
		return fmt.Errorf("notify: DATA: %w", err)
	}
	if _, err := w.Write(body); err != nil {
		_ = w.Close()
		return fmt.Errorf("notify: เขียนเนื้อหา: %w", err)
	}
	if err := w.Close(); err != nil {
		return fmt.Errorf("notify: เซิร์ฟเวอร์ไม่รับอีเมล: %w", err)
	}
	return c.Quit()
}

// buildMessage ประกอบอีเมลแบบ text/plain UTF-8 · หัวเรื่องเข้ารหัสแบบ RFC 2047 · เนื้อหาเป็น base64
// เพื่อไม่ต้องกังวลเรื่องภาษาไทยและบรรทัดยาว
func buildMessage(from, to *mail.Address, msg Message) ([]byte, error) {
	var id [12]byte
	if _, err := rand.Read(id[:]); err != nil {
		return nil, fmt.Errorf("notify: สร้าง Message-ID ไม่ได้: %w", err)
	}
	domain := from.Address[strings.LastIndex(from.Address, "@")+1:]

	var b bytes.Buffer
	header := func(k, v string) { fmt.Fprintf(&b, "%s: %s\r\n", k, v) }
	header("From", from.String())
	header("To", to.Address)
	header("Subject", mime.BEncoding.Encode("UTF-8", msg.Subject))
	header("Date", time.Now().Format(time.RFC1123Z))
	header("Message-ID", "<"+hex.EncodeToString(id[:])+"@"+domain+">")
	header("MIME-Version", "1.0")
	header("Content-Type", "text/plain; charset=UTF-8")
	header("Content-Transfer-Encoding", "base64")
	b.WriteString("\r\n")

	enc := base64.StdEncoding.EncodeToString([]byte(msg.Body))
	for len(enc) > 76 {
		b.WriteString(enc[:76] + "\r\n")
		enc = enc[76:]
	}
	b.WriteString(enc + "\r\n")
	return b.Bytes(), nil
}
