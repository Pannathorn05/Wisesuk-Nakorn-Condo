// Package notify ส่งข้อความออกนอกระบบ — ตอนนี้มีแค่อีเมล ใช้ส่งรหัสลืมรหัสผ่าน (AC-23)
//
// โค้ดที่ส่งอีเมลรู้จักแค่ interface Mailer:
//   - SMTPMailer ส่งจริงผ่าน SMTP ใช้ได้กับ Gmail, SendGrid, Amazon SES, mailpit
//   - LogMailer พิมพ์ลง log แทนการส่ง ใช้ตอน dev ที่ไม่ได้ตั้ง SMTP_HOST (production ห้าม — config ไม่ผ่าน)
//   - Fake เก็บข้อความไว้ให้เทสตรวจ
package notify

import (
	"context"
	"log/slog"
	"sync"
)

// Message คืออีเมลข้อความล้วน (text/plain UTF-8) หนึ่งฉบับถึงผู้รับหนึ่งคน
type Message struct {
	To      string
	Subject string
	Body    string
}

type Mailer interface {
	Send(ctx context.Context, m Message) error
}

// New เลือกตัวส่งตามค่าตั้ง: ไม่มี host = พิมพ์ลง log
func New(cfg SMTPConfig) Mailer {
	if cfg.Host == "" {
		return &LogMailer{}
	}
	return NewSMTPMailer(cfg)
}

// LogMailer ไม่ส่งจริง พิมพ์ข้อความทั้งฉบับลง log — สำหรับ dev เท่านั้น เพราะเนื้อหามีรหัส OTP
type LogMailer struct{}

func (*LogMailer) Send(_ context.Context, m Message) error {
	slog.Warn("อีเมลไม่ได้ส่งจริง (ไม่ได้ตั้ง SMTP_HOST) — แสดงใน log แทน",
		"to", m.To, "subject", m.Subject, "body", m.Body)
	return nil
}

// Fake เก็บข้อความที่ส่งไว้ให้เทสตรวจ · ตั้ง Err เพื่อจำลองการส่งล้มเหลว
type Fake struct {
	Err error

	mu   sync.Mutex
	sent []Message
}

func (f *Fake) Send(_ context.Context, m Message) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	if f.Err != nil {
		return f.Err
	}
	f.sent = append(f.sent, m)
	return nil
}

// Sent คืนสำเนาข้อความที่ส่งสำเร็จทั้งหมดตามลำดับ
func (f *Fake) Sent() []Message {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]Message(nil), f.sent...)
}
