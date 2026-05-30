import { db } from "../lib/firebase";
import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDoc, getDocs, query, orderBy, serverTimestamp, Timestamp
} from "firebase/firestore";

/** รวม date+time เป็น Firestore Timestamp */
export function toOccurredAt(dateObj, timeObj) {
  const d = new Date(dateObj);
  const t = new Date(timeObj);
  d.setHours(t.getHours(), t.getMinutes(), 0, 0);
  return Timestamp.fromDate(d);
}

/** เพิ่มรายการใหม่ที่ users/{uid}/records */
export async function addRecord(uid, payload) {
  const ref = collection(db, "users", uid, "records");
  return addDoc(ref, {
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** แก้ไขรายการ */
export async function updateRecord(uid, recordId, payload) {
  const ref = doc(db, "users", uid, "records", recordId);
  await updateDoc(ref, { ...payload, updatedAt: serverTimestamp() });
}

/** ลบรายการ */
export async function deleteRecord(uid, recordId) {
  const ref = doc(db, "users", uid, "records", recordId);
  await deleteDoc(ref);
}

/** ดึงรายการ เรียงล่าสุดก่อน */
export async function listRecords(uid) {
  const ref = collection(db, "users", uid, "records");
  const q = query(ref, orderBy("occurredAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** ดึงรายการเดียว */
export async function getRecord(uid, recordId) {
  const ref = doc(db, "users", uid, "records", recordId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}