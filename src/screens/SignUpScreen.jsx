import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { signUpWithEmail } from "../services/auth";
import { saveUserData } from "../services/userService";
import { useAppTheme } from "../theme/ThemeProvider";

import { authErrorToThai } from "../utils/authErrors";

export default function SignUpScreen({ navigation }) {
  const { theme } = useAppTheme();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const onSignUp = async () => {
    if (!username || !email || !password || !confirm)
      return Alert.alert("กรอกข้อมูลให้ครบ", "ทุกช่องจำเป็น");
    if (password.length < 6)
      return Alert.alert("รหัสสั้นเกินไป", "ต้องมีอย่างน้อย 6 ตัวอักษร");
    if (password !== confirm)
      return Alert.alert("รหัสไม่ตรงกัน", "โปรดตรวจสอบรหัสผ่าน");

    try {
      setLoading(true);
      const user = await signUpWithEmail(
        email.trim(),
        password,
        username.trim()
      );
      await saveUserData(user.uid, {
        username: username.trim(),
        email: email.trim(),
        createdAtIso: new Date().toISOString(),
      });
    } catch (e) {
      const msg = authErrorToThai(e.code) ?? e.message;
      Alert.alert("สมัครสมาชิกไม่สำเร็จ", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <WhitePanel style={{ paddingTop: 28 }}>
        <Text style={[styles.panelTitle, { color: theme.colors.text }]}>
          สมัครสมาชิก
        </Text>

        <Text style={[styles.label, { color: theme.colors.text }]}>
          ชื่อแสดง
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.fieldBg,
              borderColor: theme.colors.panelBorder,
              color: theme.colors.text,
            },
          ]}
          placeholder="ชื่อของคุณ"
          placeholderTextColor={theme.colors.textMuted}
          value={username}
          onChangeText={setUsername}
        />

        <Text style={[styles.label, { color: theme.colors.text }]}>อีเมล</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.fieldBg,
              borderColor: theme.colors.panelBorder,
              color: theme.colors.text,
            },
          ]}
          placeholder="your.email@example.com"
          placeholderTextColor={theme.colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={[styles.label, { color: theme.colors.text }]}>
          รหัสผ่าน
        </Text>
        <View style={{ position: "relative" }}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.fieldBg,
                borderColor: theme.colors.panelBorder,
                color: theme.colors.text,
              },
            ]}
            placeholder="อย่างน้อย 6 ตัวอักษร"
            placeholderTextColor={theme.colors.textMuted}
            secureTextEntry={secure}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            style={styles.showBtn}
            onPress={() => setSecure((s) => !s)}
          >
            <Text style={[styles.showText, { color: theme.colors.text }]}>
              {secure ? "แสดง" : "ซ่อน"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.label, { color: theme.colors.text }]}>
          ยืนยันรหัสผ่าน
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.fieldBg,
              borderColor: theme.colors.panelBorder,
              color: theme.colors.text,
            },
          ]}
          placeholder="ใส่รหัสผ่านอีกครั้ง"
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={secure}
          value={confirm}
          onChangeText={setConfirm}
        />

        <TouchableOpacity
          style={[
            styles.primaryBtn,
            { backgroundColor: theme.colors.buttonBg },
          ]}
          onPress={onSignUp}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.buttonText} />
          ) : (
            <Text
              style={[styles.primaryText, { color: theme.colors.buttonText }]}
            >
              สมัครสมาชิก
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.rowCenter}>
          <Text style={{ color: theme.colors.textMuted }}>
            มีบัญชีอยู่แล้ว?
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={[styles.link, { color: theme.colors.text }]}>
              {" "}
              เข้าสู่ระบบ
            </Text>
          </TouchableOpacity>
        </View>
      </WhitePanel>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, marginTop: 8 },
  brand: { fontSize: 18, fontWeight: "700" },

  panelTitle: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  label: { marginTop: 12, marginBottom: 6, fontWeight: "600" },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
  },
  showBtn: { position: "absolute", right: 12, top: 12, padding: 6 },
  showText: { fontWeight: "600" },

  primaryBtn: {
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryText: { fontWeight: "700" },
  rowCenter: { flexDirection: "row", justifyContent: "center", marginTop: 14 },
  link: { fontWeight: "700" },
});
