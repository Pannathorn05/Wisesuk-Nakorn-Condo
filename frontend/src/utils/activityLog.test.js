import {
  formatActionWithDetail,
  formatActivityText,
  getActionChanges,
  getActionDetail,
  makeBranchNamer,
} from "./activityLog";

describe("formatActionWithDetail", () => {
  it("ต่อเลขห้องท้ายชื่อ action ของห้อง", () => {
    expect(formatActionWithDetail({ action: "room.create", detail: { room_number: "A-101" } })).toBe(
      "เพิ่มห้องพัก ห้อง A-101"
    );
  });

  it("เปลี่ยนสถานะห้องแสดงสถานะใหม่เป็นภาษาไทย", () => {
    expect(
      formatActionWithDetail({ action: "room.update_status", detail: { room_number: "A-101", status: "maintenance" } })
    ).toBe('เปลี่ยนสถานะห้องพัก ห้อง A-101 เป็น "ปิดปรับปรุง"');
  });

  it("การจองแสดงรหัสและประเภทการเข้าพัก", () => {
    expect(formatActionWithDetail({ action: "booking.create", detail: { code: "BKG-012", stay_type: "daily" } })).toBe(
      "สร้างการจอง BKG-012 (รายวัน)"
    );
  });

  it("ไม่มี detail หรือ detail ว่าง (log เก่า) แสดงแค่ชื่อ action", () => {
    expect(formatActionWithDetail({ action: "room.delete", detail: {} })).toBe("ลบห้องพัก");
    expect(formatActionWithDetail({ action: "auth.login" })).toBe("เข้าสู่ระบบ");
  });

  it("ไม่แสดง id ภายในที่คนอ่านไม่รู้เรื่อง", () => {
    expect(getActionDetail({ action: "room.add_image", detail: { room_image_id: "rimg-001" } })).toBe("");
    expect(
      getActionDetail({ action: "room.add_image", detail: { room_number: "201", room_image_id: "rimg-001", image_url: "x" } })
    ).toBe("ห้อง 201");
  });

  it("admin.update แสดงสถานะเปิด/ปิดใช้งาน", () => {
    expect(formatActionWithDetail({ action: "admin.update", detail: { is_active: false } })).toBe(
      "แก้ไขบัญชีผู้ดูแล (ปิดใช้งาน)"
    );
  });
});

describe("formatActivityText", () => {
  it("กล่องกิจกรรมล่าสุดมีรายละเอียดต่อท้ายด้วย", () => {
    expect(
      formatActivityText({ actor_role: "admin", branch_name: "เจริญกรุงเพลส", action: "room.create", detail: { room_number: "101" } })
    ).toBe("Admin เจริญกรุงเพลส เพิ่มห้องพัก ห้อง 101");
  });
});

const branchName = makeBranchNamer([
  { id: "brn-001", name: "ประชาอุทิศ 45" },
  { branch_id: "brn-002", branch_name: "บางแค" }, // รูปแบบ BranchStats ของแดชบอร์ด
]);

describe("รายละเอียดของบัญชีผู้ดูแล", () => {
  it("ย้ายสาขาแสดงชื่อสาขาต้นทาง → ปลายทาง", () => {
    const log = {
      action: "admin.update",
      detail: { email: "a@x.com", is_active: true, from_branch_id: "brn-001", to_branch_id: "brn-002", changes: {} },
    };
    expect(formatActionWithDetail(log, branchName)).toBe("แก้ไขบัญชีผู้ดูแล a@x.com ย้ายจาก ประชาอุทิศ 45 → บางแค");
  });

  it("ปลดออกจากสาขา / ไม่ได้ย้ายสาขาไม่ต้องบอก", () => {
    const base = { email: "a@x.com", is_active: true, changes: {} };
    expect(
      getActionDetail({ action: "admin.update", detail: { ...base, from_branch_id: "brn-001", to_branch_id: "" } }, branchName)
    ).toBe("a@x.com ปลดออกจาก ประชาอุทิศ 45");
    expect(
      getActionDetail({ action: "admin.update", detail: { ...base, from_branch_id: "brn-001", to_branch_id: "brn-001" } }, branchName)
    ).toBe("a@x.com");
  });

  it("admin.unassign บอกสาขาและเหตุผล", () => {
    expect(
      formatActionWithDetail({ action: "admin.unassign", detail: { from_branch_id: "brn-002", reason: "replaced" } }, branchName)
    ).toBe("ปลดผู้ดูแลออกจากสาขา บางแค (มีผู้ดูแลคนใหม่แทน)");
  });

  it("admin.unassign แสดงชื่อและอีเมลของคนที่ถูกปลด (backend 97c8278)", () => {
    const detail = { name: "สมหญิง งานดี", email: "a@x.com", from_branch_id: "brn-002", reason: "replaced" };
    expect(formatActionWithDetail({ action: "admin.unassign", detail }, branchName)).toBe(
      "ปลดผู้ดูแลออกจากสาขา สมหญิง งานดี (a@x.com) สาขา บางแค (มีผู้ดูแลคนใหม่แทน)"
    );
  });

  it("admin.delete แสดงชื่อ อีเมล และสาขา", () => {
    expect(
      getActionDetail({ action: "admin.delete", detail: { name: "สมหญิง งานดี", email: "a@x.com", branch_id: "brn-001" } }, branchName)
    ).toBe("สมหญิง งานดี (a@x.com) สาขา ประชาอุทิศ 45");
  });

  it("ไม่มีรายชื่อสาขาก็ไม่โชว์ id ดิบ", () => {
    expect(getActionDetail({ action: "admin.delete", detail: { name: "ก ข", branch_id: "brn-009" } }, branchName)).toBe("ก ข");
  });
});

describe("getActionChanges", () => {
  it("แสดงค่าก่อน → หลัง ของฟิลด์สั้น และบอกแค่ชื่อฟิลด์ที่ยาว", () => {
    const log = {
      action: "room.update",
      detail: {
        room_number: "201",
        changes: {
          price: { from: 3400, to: 3500 },
          description: { from: "", to: "ห้องมุม" },
          status: { from: "available", to: "maintenance" },
        },
      },
    };
    expect(getActionChanges(log)).toBe('ราคา 3,400 → 3,500 · สถานะ ว่าง → ปิดปรับปรุง · รายละเอียด');
  });

  it("สถานะของใบจองใช้ป้ายของใบจอง และ reject มีเหตุผล", () => {
    const log = {
      action: "booking.reject",
      detail: { code: "BKG-1", reason: "สลิปไม่ชัด", changes: { status: { from: "awaiting_review", to: "pending_payment" } } },
    };
    expect(getActionChanges(log)).toBe("สถานะ รอตรวจสอบ → รอชำระเงิน · เหตุผล: สลิปไม่ชัด");
  });

  it("พิกัดเปลี่ยนทั้งคู่แสดงครั้งเดียว · ไม่มี changes คืนค่าว่าง", () => {
    const log = { action: "branch.update", detail: { changes: { latitude: { from: 1, to: 2 }, longitude: { from: 1, to: 2 } } } };
    expect(getActionChanges(log)).toBe("พิกัด");
    expect(getActionChanges({ action: "room.create", detail: { room_number: "1" } })).toBe("");
  });
});

describe("action ใหม่", () => {
  it("login ไม่สำเร็จบอกเหตุผล", () => {
    expect(
      formatActionWithDetail({ action: "auth.login_failed", detail: { email: "a@x.com", reason: "wrong_password" } })
    ).toBe("เข้าสู่ระบบไม่สำเร็จ a@x.com (รหัสผ่านไม่ถูกต้อง)");
    expect(formatActionWithDetail({ action: "auth.logout", detail: {} })).toBe("ออกจากระบบ");
  });

  it("เปลี่ยนรหัสผ่านไม่สำเร็จบอกเหตุผล และบอกเมื่อถูกออกจากระบบทุกอุปกรณ์", () => {
    const failed = (detail) => formatActionWithDetail({ action: "user.change_password_failed", detail });
    expect(failed({ reason: "wrong_password", sessions_revoked: false })).toBe(
      "เปลี่ยนรหัสผ่านไม่สำเร็จ (รหัสผ่านเดิมไม่ถูกต้อง)"
    );
    expect(failed({ reason: "wrong_password", sessions_revoked: true })).toBe(
      "เปลี่ยนรหัสผ่านไม่สำเร็จ (รหัสผ่านเดิมไม่ถูกต้อง) · ออกจากระบบทุกอุปกรณ์"
    );
    expect(failed({ reason: "rate_limited", sessions_revoked: false })).toBe(
      "เปลี่ยนรหัสผ่านไม่สำเร็จ (กรอกรหัสเดิมผิดเกินจำนวนครั้ง ถูกระงับชั่วคราว)"
    );
  });
});

describe("ชื่อผู้ทำและคำนำหน้าชื่อ", () => {
  test("แสดงชื่อผู้ทำต่อจากบทบาท", () => {
    expect(formatActivityText({ actor_role: "member", actor_name: "อรุณ ดีใจ", action: "auth.logout", detail: {} })).toBe(
      "สมาชิก อรุณ ดีใจ ออกจากระบบ"
    );
  });
  test("แก้ข้อมูลส่วนตัวบอกว่าแก้อะไร รวมคำนำหน้าชื่อเป็นภาษาไทย", () => {
    const log = {
      action: "user.update_profile",
      detail: { changes: { name_prefix: { from: "", to: "mr" }, first_name: { from: "อรุณ", to: "อรุณี" } } },
    };
    expect(getActionChanges(log)).toBe("คำนำหน้าชื่อ - → นาย · ชื่อ อรุณ → อรุณี");
  });
});
