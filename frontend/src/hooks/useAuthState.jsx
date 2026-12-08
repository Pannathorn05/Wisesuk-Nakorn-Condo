import { useEffect, useReducer, useState } from "react";
import { isLoggedIn, onAuthChange, getCurrentUser } from "../utils/authStorage";

// รู้ทันทีว่า login/logout เปลี่ยนสถานะ (ใช้ใน Header — FE-24) ไม่ต้อง reload หน้าเพื่อเห็นผล
export function useAuthState() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn);

  useEffect(() => onAuthChange(() => setLoggedIn(isLoggedIn())), []);

  return loggedIn;
}

// user ปัจจุบันจาก authStorage — re-render ทุกครั้งที่มี auth event รวมถึงตอนแก้โปรไฟล์ที่สถานะ login ไม่เปลี่ยน
// (useAuthState อย่างเดียวไม่พอ: ค่า true → true ไม่ทำให้ re-render ชื่อบน Header จึงไม่อัปเดต)
export function useCurrentUser() {
  const [, rerender] = useReducer((n) => n + 1, 0);

  useEffect(() => onAuthChange(rerender), []);

  return isLoggedIn() ? getCurrentUser() : null;
}
