// src/screens/HomeScreen.jsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { auth } from "../lib/firebase";
import { logout } from "../services/auth";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import ProfileButton from "../components/ProfileButton";
import { useAppTheme } from "../theme/ThemeProvider";

export default function HomeScreen({ navigation }) {
  const { theme, toggle, mode } = useAppTheme();
  const user = auth.currentUser;

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      Alert.alert("Sign Out Failed", e?.message ?? "Unknown error");
    }
  };

  return (
    <ScreenBackground>
      <ProfileButton
        onPress={() => navigation.navigate("ProfileScreen")}
        style={{ marginRight: 10 }}
      />

      <WhitePanel>
        <View style={{ gap: 8 }}>
          <Text style={[styles.title, { color: theme.colors.text }]}>
            Welcome 🎉
          </Text>

          <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
            UID: {user?.uid ?? "-"}
          </Text>
          <Text style={[styles.sub, { color: theme.colors.textMuted }]}>
            Email: {user?.email ?? "-"}
          </Text>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.colors.buttonBg }]}
            onPress={handleLogout}
            activeOpacity={0.9}
          >
            <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
              Sign Out
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.colors.buttonBg }]}
            onPress={toggle}
            activeOpacity={0.9}
          >
            <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
              Switch to {mode === "dark" ? "Light" : "Dark"} Theme
            </Text>
          </TouchableOpacity>

          {/* ไปหน้า ListScreen */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.colors.buttonBg }]}
            onPress={() => navigation.navigate("List")}
            activeOpacity={0.9}
          >
            <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
              รายการ
            </Text>
          </TouchableOpacity>

          {/* ไปหน้า Profile */}
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: theme.colors.buttonBg }]}
            onPress={() => navigation.navigate("Profile")}
            activeOpacity={0.9}
          >
            <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
              Profile
            </Text>
          </TouchableOpacity>
        </View>
      </WhitePanel>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "800", marginBottom: 4 },
  sub: { fontSize: 14 },
  btn: {
    marginTop: 14,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnText: { fontWeight: "700", fontSize: 16 },
});
