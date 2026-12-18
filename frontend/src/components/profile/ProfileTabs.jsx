import "./ProfileForms.css";

export const PROFILE_TABS = [
  { key: "info", label: "ข้อมูลส่วนตัว" },
  { key: "password", label: "เปลี่ยนรหัสผ่าน" },
];

// ?tab=password → แท็บเปลี่ยนรหัสผ่าน · ค่าอื่น/ไม่มี → ข้อมูลส่วนตัว
export function tabFromParams(params) {
  return params.get("tab") === "password" ? "password" : "info";
}

// แท็บ segmented ข้อมูลส่วนตัว / เปลี่ยนรหัสผ่าน (ภาพ 25–26) — ใช้ทั้งหน้า /profile และหน้าโปรไฟล์ผู้ดูแล
export function ProfileTabs({ tab, onSelect }) {
  return (
    <div className="profile-tabs" role="tablist" aria-label="หมวดข้อมูลส่วนตัว">
      {PROFILE_TABS.map((t) => (
        <button
          key={t.key}
          type="button"
          role="tab"
          aria-selected={tab === t.key}
          className={`profile-tabs__btn ${tab === t.key ? "is-active" : ""}`}
          onClick={() => onSelect(t.key)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
