// src/services/records.js
import { db } from "../lib/firebase";
import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

/** เพิ่มรายการใหม่ */
export async function addRecord(uid, { amount, type, category, remark, occurredAt }) {
  const ref = collection(db, "users", uid, "records");
  return await addDoc(ref, {
    uid,
    amount: Number(amount),
    type,                    // 'income' | 'expense'
    category,
    remark: remark || "",
    occurredAt,              // Firestore Timestamp หรือ new Date()
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** แก้ไขรายการ */
export async function updateRecord(uid, recordId, data) {
  const ref = doc(db, "users", uid, "records", recordId);
  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/** ลบรายการ */
export async function deleteRecord(uid, recordId) {
  const ref = doc(db, "users", uid, "records", recordId);
  await deleteDoc(ref);
}

/** ดึงรายการของผู้ใช้ เรียงตามเวลาเกิดรายการ (ล่าสุดก่อน) */
export async function listRecords(uid) {
  const ref = collection(db, "users", uid, "records");
  const q = query(ref, orderBy("occurredAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** ดึงรายการเดียว */
export async function getRecord(uid, recordId) {
  const ref = doc(db, "users", uid, "records", recordId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}
