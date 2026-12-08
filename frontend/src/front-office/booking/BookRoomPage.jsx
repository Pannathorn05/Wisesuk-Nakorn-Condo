import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { getRoom } from "../../api/roomApi";
import { getBranch } from "../../api/branchApi";
import { createBooking } from "../../api/bookingApi";
import { ApiError } from "../../api/client";
import { ErrorState } from "../../components/common/ErrorState";
import { Skeleton } from "../../components/common/Skeleton";
import { AuthInput } from "../../components/auth/AuthInput";
import { IconCalendar, IconUser, IconPhone } from "../../components/icons/index";
import { DateFilterDropdown } from "../shared/components/DateFilterDropdown";
import { toDateKey } from "../shared/utils/calendar";
import { apiErrorText } from "../shared/utils/apiErrorText";
import { useProfile } from "../shared/hooks/useProfile";
import { BookingRoomCard, BookingRoomCardSkeleton } from "./components/BookingRoomCard";
import { BookingPanel, BookingSummary, BookingField, REFUND_WARNING } from "./components/BookingPanel";
import {
  emptyBookingValues,
  validateBooking,
  buildBookingPayload,
  buildSummary,
  RELATION_OPTIONS,
} from "./utils/bookingForm";
import "../../components/auth/AuthForm.css";
import "./BookingFlow.css";
import { sanitizePhone, PHONE_INPUT_PROPS } from "../../utils/phone";

const STAY_TYPE_TEXT = { daily: "รายวัน", monthly: "รายเดือน" };
const BLOCKED_STATUS = { occupied: "ห้องนี้มีผู้เช่าอยู่แล้ว", maintenance: "ห้องนี้อยู่ระหว่างปรับปรุง" };

// วันที่จาก query (ส่งมาจาก filter หน้าค้นหา) — รับเฉพาะ "YYYY-MM-DD" ที่ไม่เป็นอดีต
function queryDate(params, key, todayKey) {
  const v = params.get(key) || "";
  return /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= todayKey ? v : "";
}

// หน้าจองห้องพัก (docs/task/frontend/18-member-booking-payment.md FE-91–93, prototype ภาพ 39 / 43)
// กด "ชำระเงิน" = สร้างใบจองจริง (POST /bookings, ถือห้องไว้) แล้วไปหน้าชำระเงินของใบนั้น (Gap 3)
export function BookRoomPage() {
  const { roomId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const todayKey = toDateKey(new Date());

  const roomQ = useAsync((signal) => getRoom(roomId, signal).then((res) => res.data), [roomId]);
  const room = roomQ.data;
  const monthly = room?.stay_type === "monthly";
  // ค่ามัดจำรายเดือน = contract_fee ของสาขา (Gap 7) — โหลดไม่ได้ก็ยังจองได้ ยอดจริงมาจาก backend
  const feeQ = useAsync(
    (signal) =>
      monthly ? getBranch(room.branch_id, signal).then((res) => res.data?.contract_fee ?? null) : Promise.resolve(null),
    [room?.branch_id, monthly]
  );
  const { user } = useProfile();

  const [values, setValues] = useState(() => ({
    ...emptyBookingValues(),
    check_in_date: queryDate(params, "check_in", todayKey),
    check_out_date: queryDate(params, "check_out", todayKey),
    move_in_date: queryDate(params, "move_in_date", todayKey),
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [conflict, setConflict] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // เติมชื่อ/เบอร์จากบัญชีครั้งเดียว (แก้ได้ — ผู้เข้าพักอาจไม่ใช่เจ้าของบัญชี) Gap 4
  const prefilled = useRef(false);
  useEffect(() => {
    if (!user || prefilled.current) return;
    prefilled.current = true;
    setValues((v) => ({
      ...v,
      guest_first_name: v.guest_first_name || user.first_name || "",
      guest_last_name: v.guest_last_name || user.last_name || "",
      guest_phone: v.guest_phone || sanitizePhone(user.phone),
    }));
  }, [user]);

  function update(patch) {
    setValues((v) => ({ ...v, ...patch }));
    setFieldErrors((e) => {
      const next = { ...e };
      Object.keys(patch).forEach((k) => delete next[k]);
      return next;
    });
    setFormError("");
    setConflict("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting || !room) return;
    const errors = validateBooking(values, room.stay_type, todayKey);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError("กรุณาตรวจสอบข้อมูลที่กรอก");
      return;
    }
    setFormError("");
    setConflict("");
    setSubmitting(true);
    try {
      const res = await createBooking(buildBookingPayload(room, values));
      // replace: กด back จากหน้าชำระเงินจะไม่กลับมาที่ฟอร์มแล้วสร้างใบซ้ำ
      navigate(`/bookings/${res.data.id}/payment`, { replace: true });
    } catch (err) {
      setSubmitting(false);
      if (err instanceof ApiError && err.status === 409) {
        setConflict(apiErrorText(err, {}, "ห้องนี้ไม่ว่างในช่วงวันที่ที่เลือก"));
      } else if (err instanceof ApiError && err.status === 404) {
        setFormError("ไม่พบห้องพักนี้ หรือห้องนี้ไม่เปิดให้จองแล้ว");
      } else if (err instanceof ApiError && err.fields) {
        setFieldErrors(err.fields);
        setFormError("กรุณาตรวจสอบข้อมูลที่กรอก");
      } else {
        setFormError(apiErrorText(err, {}, "จองห้องพักไม่สำเร็จ กรุณาลองใหม่"));
      }
    }
  }

  let left;
  let right;
  if (roomQ.loading) {
    left = <BookingRoomCardSkeleton />;
    right = (
      <div className="bk-panel bk-panel--loading" aria-busy="true">
        <Skeleton height="64px" radius="0" />
        <div className="bk-panel__body">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height="2.8rem" style={{ marginTop: i > 1 ? 16 : 0 }} />
          ))}
        </div>
      </div>
    );
  } else if (roomQ.error) {
    const notFound = roomQ.error instanceof ApiError && (roomQ.error.status === 404 || roomQ.error.status === 400);
    right = notFound ? (
      <div className="bk-state">
        <p>ไม่พบห้องพัก หรือห้องนี้ไม่เปิดให้จองแล้ว</p>
        <Link to="/rooms" className="btn btn-primary">
          กลับไปค้นหาห้องพัก
        </Link>
      </div>
    ) : (
      <ErrorState message={apiErrorText(roomQ.error, {}, "โหลดข้อมูลห้องพักไม่สำเร็จ")} onRetry={roomQ.refetch} />
    );
  } else if (room) {
    const blocked = BLOCKED_STATUS[room.status];
    const summary = buildSummary(room, values, feeQ.data);
    left = <BookingRoomCard room={room} />;
    right = (
      <BookingPanel
        icon={<IconCalendar width={20} height={20} />}
        title="แบบฟอร์มจองห้องพัก"
        subtitle="กรุณากรอกข้อมูลให้ครบถ้วน"
      >
        <form className="bk-form" onSubmit={handleSubmit} noValidate>
          <div className="bk-grid bk-grid--type">
            <AuthInput label="ประเภทการเข้าพักอาศัย" value={STAY_TYPE_TEXT[room.stay_type] || "-"} readOnly />
            <AuthInput label="สาขา" value={room.branch_name || "-"} readOnly />
            {!monthly && <AuthInput label="ห้อง" value={room.room_number || "-"} readOnly />}
          </div>

          {monthly && (
            <div className="bk-grid bk-grid--3">
              <AuthInput label="อาคาร" value={room.building || "-"} readOnly />
              <AuthInput label="ชั้น" value={room.floor ?? "-"} readOnly />
              <AuthInput label="ห้อง" value={room.room_number || "-"} readOnly />
            </div>
          )}

          <div className="bk-grid bk-grid--2">
            {monthly ? (
              <>
                <BookingField label="วันที่ต้องการเข้าอยู่" error={fieldErrors.move_in_date}>
                  <DateFilterDropdown
                    stayType="monthly"
                    from={values.move_in_date}
                    onChange={(key) => update({ move_in_date: key })}
                  />
                </BookingField>
                <BookingField label="วันที่ต้องการทำสัญญา (ไม่บังคับ)" error={fieldErrors.contract_date}>
                  <DateFilterDropdown
                    stayType="monthly"
                    from={values.contract_date}
                    onChange={(key) => update({ contract_date: key })}
                  />
                </BookingField>
              </>
            ) : (
              <>
                <BookingField label="วันเข้าพัก" error={fieldErrors.check_in_date}>
                  <DateFilterDropdown
                    stayType="monthly"
                    from={values.check_in_date}
                    onChange={(key) =>
                      update({
                        check_in_date: key,
                        // วันออกเดิมไม่หลังวันเข้าใหม่แล้ว → ล้างให้เลือกใหม่
                        ...(values.check_out_date && key && values.check_out_date <= key ? { check_out_date: "" } : {}),
                      })
                    }
                  />
                </BookingField>
                <BookingField label="วันเช็คเอาท์" error={fieldErrors.check_out_date}>
                  <DateFilterDropdown
                    key={values.check_in_date || "none"}
                    stayType="monthly"
                    from={values.check_out_date}
                    minDate={values.check_in_date ? nextDay(values.check_in_date) : undefined}
                    onChange={(key) => update({ check_out_date: key })}
                  />
                </BookingField>
              </>
            )}
          </div>

          <div className="bk-grid bk-grid--2">
            <AuthInput
              label="ชื่อ"
              icon={<IconUser width={18} height={18} />}
              value={values.guest_first_name}
              onChange={(e) => update({ guest_first_name: e.target.value })}
              error={fieldErrors.guest_first_name}
              autoComplete="given-name"
            />
            <AuthInput
              label="นามสกุล"
              icon={<IconUser width={18} height={18} />}
              value={values.guest_last_name}
              onChange={(e) => update({ guest_last_name: e.target.value })}
              error={fieldErrors.guest_last_name}
              autoComplete="family-name"
            />
          </div>

          <div className="bk-grid bk-grid--contact">
            <AuthInput
              label="เบอร์โทรศัพท์"
              {...PHONE_INPUT_PROPS}
              icon={<IconPhone width={18} height={18} />}
              placeholder="0800000000"
              value={values.guest_phone}
              onChange={(e) => update({ guest_phone: sanitizePhone(e.target.value) })}
              error={fieldErrors.guest_phone}
              autoComplete="tel"
            />
            <AuthInput
              label="เบอร์ติดต่อฉุกเฉิน"
              {...PHONE_INPUT_PROPS}
              icon={<IconPhone width={18} height={18} />}
              placeholder="-"
              value={values.emergency_phone}
              onChange={(e) => update({ emergency_phone: sanitizePhone(e.target.value) })}
              error={fieldErrors.emergency_phone}
            />
            <BookingField label="ความสัมพันธ์" error={fieldErrors.emergency_relation}>
              <select
                className="bk-select"
                value={values.emergency_relation}
                onChange={(e) => update({ emergency_relation: e.target.value })}
                disabled={!values.emergency_phone.trim()}
              >
                <option value="">-</option>
                {RELATION_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </BookingField>
          </div>

          <BookingSummary
            summary={summary}
            pendingText={monthly && feeQ.loading ? "กำลังคำนวณ..." : monthly ? "ยอดจะแสดงหลังยืนยันการจอง" : "-"}
          />

          {blocked && (
            <p className="bk-banner bk-banner--error" role="alert">
              {blocked} ไม่สามารถจองได้ในขณะนี้ — <Link to="/rooms">เลือกห้องอื่น</Link>
            </p>
          )}
          {conflict && (
            <p className="bk-banner bk-banner--error" role="alert">
              {conflict} — <Link to="/rooms">กลับไปค้นหาห้องพัก</Link>
            </p>
          )}
          {formError && (
            <p className="bk-banner bk-banner--error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="btn btn-primary bk-submit" disabled={submitting || Boolean(blocked)}>
            {submitting ? "กำลังจอง..." : "ชำระเงิน"}
          </button>
          <p className="bk-warning">{REFUND_WARNING}</p>
        </form>
      </BookingPanel>
    );
  }

  return (
    <section className="section bk-page">
      <div className="container">
        <header className="bk-page__heading">
          <h1>จองห้องพัก</h1>
          <p>ทำรายการจองของคุณ</p>
        </header>
        <div className={`bk-page__grid ${left ? "" : "bk-page__grid--single"}`}>
          {left}
          <div className="bk-page__main">{right}</div>
        </div>
      </div>
    </section>
  );
}

function nextDay(key) {
  const [y, m, d] = key.split("-").map(Number);
  return toDateKey(new Date(y, m - 1, d + 1));
}
