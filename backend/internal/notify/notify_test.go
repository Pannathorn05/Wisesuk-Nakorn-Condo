// เทสระบบส่งอีเมล (AC-23, T-20)
//
//	ตัวส่ง SMTP คุยกับเซิร์ฟเวอร์ได้ครบขั้นตอน และหัวเรื่องภาษาไทยไม่เพี้ยน -> TestSMTPMailerSendsMessage
//	เซิร์ฟเวอร์ปฏิเสธผู้รับ -> คืน error ไม่เงียบ                         -> TestSMTPMailerReportsRejection
//	ตัวปลอมเก็บข้อความไว้ตรวจ และจำลองการส่งล้มเหลวได้                    -> TestFakeMailer
//	เลือกตัวส่งตามค่าตั้ง                                                -> TestNewPicksMailer
//	ส่งถึง mailpit จริง (รันเมื่อมี MAILPIT_SMTP_ADDR เท่านั้น)            -> TestSMTPMailerMailpit
package notify

import (
	"bufio"
	"context"
	"encoding/base64"
	"errors"
	"io"
	"mime"
	"net"
	"net/mail"
	"os"
	"strings"
	"sync"
	"testing"
	"time"
)

// fakeSMTPServer คือเซิร์ฟเวอร์ SMTP ขั้นต่ำสำหรับเทส รับแค่ EHLO/HELO MAIL RCPT DATA QUIT ไม่มี TLS
type fakeSMTPServer struct {
	addr       string
	rejectRcpt bool

	mu   sync.Mutex
	from string
	rcpt []string
	data string
}

func startFakeSMTP(t *testing.T, rejectRcpt bool) *fakeSMTPServer {
	t.Helper()
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatalf("listen: %v", err)
	}
	s := &fakeSMTPServer{addr: ln.Addr().String(), rejectRcpt: rejectRcpt}
	t.Cleanup(func() { _ = ln.Close() })

	go func() {
		for {
			conn, err := ln.Accept()
			if err != nil {
				return
			}
			go s.serve(conn)
		}
	}()
	return s
}

func (s *fakeSMTPServer) serve(conn net.Conn) {
	defer conn.Close()
	r := bufio.NewReader(conn)
	reply := func(line string) { _, _ = io.WriteString(conn, line+"\r\n") }

	reply("220 fake ESMTP")
	for {
		line, err := r.ReadString('\n')
		if err != nil {
			return
		}
		cmd := strings.ToUpper(strings.TrimSpace(line))
		switch {
		case strings.HasPrefix(cmd, "EHLO"), strings.HasPrefix(cmd, "HELO"):
			reply("250 fake")
		case strings.HasPrefix(cmd, "MAIL FROM:"):
			s.mu.Lock()
			s.from = strings.TrimSpace(line[len("MAIL FROM:"):])
			s.mu.Unlock()
			reply("250 OK")
		case strings.HasPrefix(cmd, "RCPT TO:"):
			if s.rejectRcpt {
				reply("550 no such user")
				continue
			}
			s.mu.Lock()
			s.rcpt = append(s.rcpt, strings.TrimSpace(line[len("RCPT TO:"):]))
			s.mu.Unlock()
			reply("250 OK")
		case cmd == "DATA":
			reply("354 go ahead")
			var b strings.Builder
			for {
				l, err := r.ReadString('\n')
				if err != nil {
					return
				}
				if l == ".\r\n" {
					break
				}
				b.WriteString(l)
			}
			s.mu.Lock()
			s.data = b.String()
			s.mu.Unlock()
			reply("250 queued")
		case cmd == "QUIT":
			reply("221 bye")
			return
		default:
			reply("250 OK")
		}
	}
}

func hostPort(t *testing.T, addr string) (string, int) {
	t.Helper()
	host, portStr, err := net.SplitHostPort(addr)
	if err != nil {
		t.Fatalf("split %q: %v", addr, err)
	}
	port := 0
	for _, c := range portStr {
		port = port*10 + int(c-'0')
	}
	return host, port
}

func TestSMTPMailerSendsMessage(t *testing.T) {
	srv := startFakeSMTP(t, false)
	host, port := hostPort(t, srv.addr)

	m := NewSMTPMailer(SMTPConfig{
		Host: host, Port: port, TLS: "none",
		From: "วิเศษสุขนครคอนโด <no-reply@wisetsuk.test>",
	})
	msg := Message{
		To:      "member@wisetsuk.test",
		Subject: "รหัสสำหรับตั้งรหัสผ่านใหม่",
		Body:    "รหัสของคุณคือ 123456\nใช้ได้ภายใน 15 นาที",
	}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := m.Send(ctx, msg); err != nil {
		t.Fatalf("Send: %v", err)
	}

	srv.mu.Lock()
	defer srv.mu.Unlock()
	if srv.from != "<no-reply@wisetsuk.test>" {
		t.Errorf("MAIL FROM = %q ต้องเป็นที่อยู่ล้วน <no-reply@wisetsuk.test>", srv.from)
	}
	if len(srv.rcpt) != 1 || srv.rcpt[0] != "<member@wisetsuk.test>" {
		t.Errorf("RCPT TO = %v", srv.rcpt)
	}

	parsed, err := mail.ReadMessage(strings.NewReader(srv.data))
	if err != nil {
		t.Fatalf("อ่านอีเมลที่ได้ไม่สำเร็จ: %v\n%s", err, srv.data)
	}
	subject, err := new(mime.WordDecoder).DecodeHeader(parsed.Header.Get("Subject"))
	if err != nil || subject != msg.Subject {
		t.Errorf("Subject ถอดได้ %q (err %v) ต้องการ %q", subject, err, msg.Subject)
	}
	if ct := parsed.Header.Get("Content-Type"); !strings.Contains(ct, "charset=UTF-8") {
		t.Errorf("Content-Type = %q ต้องระบุ charset=UTF-8", ct)
	}
	if parsed.Header.Get("To") != "member@wisetsuk.test" {
		t.Errorf("To = %q", parsed.Header.Get("To"))
	}
	if parsed.Header.Get("Date") == "" || parsed.Header.Get("Message-ID") == "" {
		t.Error("ต้องมี Date และ Message-ID ไม่งั้นผู้ให้บริการบางเจ้าจัดเป็นสแปม")
	}
	raw, _ := io.ReadAll(parsed.Body)
	if cte := parsed.Header.Get("Content-Transfer-Encoding"); cte != "base64" {
		t.Fatalf("Content-Transfer-Encoding = %q ต้องการ base64", cte)
	}
	body, err := base64.StdEncoding.DecodeString(strings.NewReplacer("\r", "", "\n", "").Replace(string(raw)))
	if err != nil {
		t.Fatalf("ถอด base64 ไม่ได้: %v", err)
	}
	if string(body) != msg.Body {
		t.Errorf("เนื้อหาที่ถอดได้ %q ต้องการ %q", body, msg.Body)
	}
	if !strings.Contains(string(body), "123456") {
		t.Errorf("เนื้อหาไม่มีรหัส: %q", body)
	}
}

func TestSMTPMailerReportsRejection(t *testing.T) {
	srv := startFakeSMTP(t, true)
	host, port := hostPort(t, srv.addr)

	m := NewSMTPMailer(SMTPConfig{Host: host, Port: port, TLS: "none", From: "no-reply@wisetsuk.test"})
	err := m.Send(context.Background(), Message{To: "x@wisetsuk.test", Subject: "s", Body: "b"})
	if err == nil {
		t.Fatal("เซิร์ฟเวอร์ปฏิเสธผู้รับ ต้องได้ error")
	}
}

func TestSMTPMailerRejectsHeaderInjection(t *testing.T) {
	m := NewSMTPMailer(SMTPConfig{Host: "127.0.0.1", Port: 1, TLS: "none", From: "no-reply@wisetsuk.test"})
	err := m.Send(context.Background(), Message{
		To: "x@wisetsuk.test\r\nBcc: victim@example.com", Subject: "s", Body: "b",
	})
	if err == nil {
		t.Fatal("ที่อยู่ผู้รับที่มีขึ้นบรรทัดใหม่ต้องถูกปฏิเสธก่อนเชื่อมต่อ")
	}
}

func TestFakeMailer(t *testing.T) {
	f := &Fake{}
	msg := Message{To: "a@b.test", Subject: "s", Body: "b"}
	if err := f.Send(context.Background(), msg); err != nil {
		t.Fatalf("Send: %v", err)
	}
	if got := f.Sent(); len(got) != 1 || got[0] != msg {
		t.Errorf("Sent = %v", got)
	}

	f.Err = errors.New("smtp down")
	if err := f.Send(context.Background(), msg); err == nil {
		t.Error("ตั้ง Err แล้วต้องคืน error")
	}
	if len(f.Sent()) != 1 {
		t.Error("ส่งล้มเหลวต้องไม่ถูกนับว่าส่งแล้ว")
	}
}

func TestNewPicksMailer(t *testing.T) {
	if _, ok := New(SMTPConfig{}).(*LogMailer); !ok {
		t.Error("ไม่มี SMTP host ต้องได้ LogMailer")
	}
	if _, ok := New(SMTPConfig{Host: "smtp.example.com", Port: 587, TLS: "starttls"}).(*SMTPMailer); !ok {
		t.Error("มี SMTP host ต้องได้ SMTPMailer")
	}
}

// TestSMTPMailerMailpit ส่งถึง mailpit จริง — แยกจาก suite ปกติ
// รัน: docker compose up -d mailpit แล้ว MAILPIT_SMTP_ADDR=127.0.0.1:1025 go test ./internal/notify -run Mailpit
func TestSMTPMailerMailpit(t *testing.T) {
	addr := os.Getenv("MAILPIT_SMTP_ADDR")
	if addr == "" {
		t.Skip("ไม่ได้ตั้ง MAILPIT_SMTP_ADDR")
	}
	host, port := hostPort(t, addr)
	m := NewSMTPMailer(SMTPConfig{Host: host, Port: port, TLS: "none", From: "no-reply@wisetsuk.test"})
	if err := m.Send(context.Background(), Message{
		To: "member@wisetsuk.test", Subject: "ทดสอบจาก notify_test", Body: "ถ้าเห็นข้อความนี้ใน mailpit แปลว่าส่งได้",
	}); err != nil {
		t.Fatalf("ส่งถึง mailpit ไม่สำเร็จ: %v", err)
	}
}
