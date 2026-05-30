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
import { signInWithEmail } from "../services/auth";
import { useAppTheme } from "../theme/ThemeProvider";

import { authErrorToThai } from "../utils/authErrors";

export default function SignInScreen({ navigation }) {
  const { theme } = useAppTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);

  const onSignIn = async () => {
    if (!email || !password)
      return Alert.alert("กรอกข้อมูลให้ครบ", "อีเมลและรหัสผ่านจำเป็น");
    try {
      setLoading(true);
      await signInWithEmail(email.trim(), password);
    } catch (e) {
      const msg = authErrorToThai(e.code) ?? e.message;
      Alert.alert("เข้าสู่ระบบไม่สำเร็จ", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenBackground>
      <WhitePanel style={{ paddingTop: 28 }}>
        <Text style={[styles.panelTitle, { color: theme.colors.text }]}>
          เข้าสู่ระบบ
        </Text>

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
            placeholder="รหัสผ่านของคุณ"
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

        <TouchableOpacity
          style={[
            styles.primaryBtn,
            { backgroundColor: theme.colors.buttonBg },
          ]}
          onPress={onSignIn}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.buttonText} />
          ) : (
            <Text
              style={[styles.primaryText, { color: theme.colors.buttonText }]}
            >
              เข้าสู่ระบบ
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.rowCenter}>
          <Text style={{ color: theme.colors.textMuted }}>ยังไม่มีบัญชี?</Text>
          <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
            <Text style={[styles.link, { color: theme.colors.text }]}>
              {" "}
              สมัครสมาชิก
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
