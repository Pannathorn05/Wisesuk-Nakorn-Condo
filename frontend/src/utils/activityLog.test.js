import { formatActionWithDetail, formatActivityText, getActionDetail } from "./activityLog";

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
