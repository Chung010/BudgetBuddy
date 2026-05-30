// src/utils/authErrors.js
export function authErrorToThai(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "อีเมลนี้ถูกใช้ไปแล้ว โปรดใช้อีเมลอื่น";
    case "auth/invalid-email":
      return "รูปแบบอีเมลไม่ถูกต้อง";
    case "auth/weak-password":
      return "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
    case "auth/wrong-password":
      return "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
    case "auth/user-not-found":
      return "ไม่พบบัญชีผู้ใช้ตามอีเมลนี้";
    case "auth/too-many-requests":
      return "พยายามเข้าสู่ระบบบ่อยเกินไป โปรดลองใหม่ภายหลัง";
    case "auth/network-request-failed":
      return "เครือข่ายมีปัญหา โปรดตรวจสอบอินเทอร์เน็ตของคุณ";
    case "auth/operation-not-allowed":
      return "ระบบยังไม่เปิดใช้งานวิธีเข้าสู่ระบบนี้";
    case "auth/internal-error":
      return "ระบบขัดข้องชั่วคราว โปรดลองใหม่";
    default:
      return null; // ให้ไปแสดง e.message เดิมเมื่อไม่รู้จักโค้ด
  }
}
