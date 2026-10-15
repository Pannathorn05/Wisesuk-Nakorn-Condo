import { Link } from "react-router-dom";
import "./ComingSoonPage.css";

// หน้ากันพัง (placeholder) สำหรับ route ที่ยังไม่ได้ implement ในรอบนี้
// ตาม docs/task/frontend/README.md — จะแทนที่ทีละหน้าเมื่อแตก task จาก prototype หน้านั้น ๆ แล้ว
// backTo/backLabel: หน้าในโซนผู้ดูแลให้ปุ่มกลับไปแดชบอร์ดของตัวเอง แทนหน้าแรกของ Guest
export function ComingSoonPage({ title, backTo = "/", backLabel = "กลับหน้าหลัก" }) {
  return (
    <section className="section coming-soon">
      <div className="container coming-soon__box">
        <h1>{title}</h1>
        <p>หน้านี้กำลังอยู่ระหว่างพัฒนา</p>
        <Link to={backTo} className="btn btn-primary">
          {backLabel}
        </Link>
      </div>
    </section>
  );
}
