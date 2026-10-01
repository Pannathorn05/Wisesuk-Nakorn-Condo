// กรอบการ์ดของหน้าแก้ไขสาขา (ภาพ 57) — หัวการ์ดพื้นครีม + ปุ่ม "แก้ไขข้อมูล" ขวาล่าง
// ปุ่มสลับเป็น "ยกเลิกแก้ไข" ตอนการ์ดอยู่ในโหมดแก้ไข (ทิ้งเฉพาะการแก้ของการ์ดนี้)
export function EditCard({ title, editing, onToggle, disabled, error, children, footer }) {
  return (
    <section className="bedit-card">
      <h2 className="bedit-card__title">{title}</h2>
      <div className="bedit-card__body">
        {children}
        {error && (
          <p className="bedit-banner" role="alert">
            {error}
          </p>
        )}
        <div className="bedit-card__footer">
          {footer}
          {onToggle && <EditToggle editing={editing} onClick={onToggle} disabled={disabled} />}
        </div>
      </div>
    </section>
  );
}

export function EditToggle({ editing, onClick, disabled }) {
  return (
    <button
      type="button"
      className={`btn bedit-toggle ${editing ? "btn-outline" : "btn-primary"}`}
      onClick={onClick}
      disabled={disabled}
    >
      {editing ? "ยกเลิกแก้ไข" : "แก้ไขข้อมูล"}
    </button>
  );
}
