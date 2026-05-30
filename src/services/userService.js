    // src/services/userService.js

import { db } from "../lib/firebase";
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";

// สร้างหรือบันทึกข้อมูลผู้ใช้ (ใช้ merge: true เพื่อไม่ overwrite ทั้งหมด)
export const saveUserData = async (uid, data) => {
  await setDoc(
    doc(db, "users", uid),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
};

// ดึงข้อมูลผู้ใช้
export const getUserData = async (uid) => {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? snap.data() : null;
};


// อัปเดตข้อมูลผู้ใช้บางฟิลด์
export const updateUserData = async (uid, data) => {
  await updateDoc(doc(db, "users", uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

