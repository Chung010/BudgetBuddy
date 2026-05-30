// src/screens/ProfileScreen.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme/ThemeProvider";
import { auth } from "../lib/firebase";
import { logout } from "../services/auth";
import { getUserData } from "../services/userService";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { useIsFocused } from "@react-navigation/native";

export default function ProfileScreen({ navigation, route }) {
  const { theme, toggle, mode } = useAppTheme();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  const loadUser = async () => {
    try {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      const data = await getUserData(uid);
      if (data) setUserData(data);
    } catch (err) {
      console.log("Error loading user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, [isFocused, route?.params?.refresh]);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScreenBackground>
      <WhitePanel>
        <View style={{ gap: 8 }}>
          <View style={[styles.container, { backgroundColor: theme.colors.panelBg }]}>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
              </TouchableOpacity>

              <Text style={[styles.headerText, { color: theme.colors.text }]}>Profile</Text>

              {/* Capsule Toggle */}
              <TouchableOpacity
                style={[
                  styles.capsuleToggle,
                  { backgroundColor: mode === "dark" ? "#333" : "#f5c542" },
                ]}
                onPress={toggle}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.capsuleText,
                    { color: mode === "dark" ? "#fff" : "#000" },
                  ]}
                >
                  {mode === "dark" ? "Dark Mode" : "Light Mode"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <Image
                source={{ uri: userData?.photoURL || "https://i.pravatar.cc/150?img=12" }}
                style={styles.avatar}
              />
              <TouchableOpacity
                style={[styles.cameraIcon, { backgroundColor: theme.colors.buttonBg }]}
                onPress={() => navigation.navigate("EditPicProfile")}
              >
                <Ionicons
                  name="camera"
                  size={15}
                  style={{ color: theme.colors.buttonText, backgroundColor: theme.colors.buttonBg }}
                />
              </TouchableOpacity>

              {/* ✅ ชื่อผู้ใช้: สีคงที่ ไม่ตามธีม */}
              <Text style={[styles.name, { color: "#111" }]}>
                {userData?.username || "Unknown User"}
              </Text>
            </View>

            {/* Account Settings */}
            <View style={[styles.panel, { backgroundColor: theme.colors.card }]}>
              <Text style={[styles.panelTitle, { color: theme.colors.text }]}>
                Account Settings
              </Text>

              {/* ✅ ชื่อผู้ใช้ (ช่องแสดงผล): สีตัวอักษรคงที่ */}
              <View style={styles.inputGroup}>
                <Ionicons name="person" size={20} color={theme.colors.textMuted} style={styles.icon} />
                <TextInput
                  style={[styles.input, { color: "#111" }]}
                  value={userData?.username || ""}
                  editable={false}
                  selectionColor="#111"
                  cursorColor="#111"
                />
              </View>

              {/* ✅ อีเมล (ช่องแสดงผล): สีตัวอักษรคงที่ */}
              <View style={styles.inputGroup}>
                <Ionicons name="mail" size={20} color={theme.colors.textMuted} style={styles.icon} />
                <TextInput
                  style={[styles.input, { color: "#111" }]}
                  value={userData?.email || ""}
                  editable={false}
                  selectionColor="#111"
                  cursorColor="#111"
                />
              </View>
            </View>

            {/* ปุ่มแก้ไขโปรไฟล์ */}
            <TouchableOpacity
              style={[styles.editButton, { backgroundColor: theme.colors.buttonBg }]}
              onPress={() => navigation.navigate("Edit", { userData })}
            >
              <Text style={[styles.editButtonText, { color: theme.colors.fieldBg }]}>
                Edit Profile
              </Text>
            </TouchableOpacity>

            {/* ปุ่มออกจากระบบ */}
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: theme.colors.buttonBg }]}
              onPress={logout}
            >
              <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
                Sign Out
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </WhitePanel>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 5 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  headerText: { fontSize: 20, fontWeight: "bold", marginLeft: 0 },
  capsuleToggle: {
    flexDirection: "row", alignItems: "center", borderRadius: 25,
    paddingVertical: 6, paddingHorizontal: 12, marginLeft: "auto",
    minWidth: 130, justifyContent: "center",
  },
  capsuleText: { fontSize: 12, fontWeight: "bold" },
  avatarContainer: { alignItems: "center", marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  cameraIcon: { position: "absolute", bottom: 25, right: "37%", padding: 6, borderRadius: 20 },
  // ✅ ชื่อผู้ใช้: ตั้งสีคงที่ด้วยสไตล์ name แล้วไป override ใน inline เป็น #111
  name: { marginTop: 10, fontSize: 18, fontWeight: "bold" },
  panel: { borderRadius: 12, padding: 16, marginBottom: 20 },
  panelTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 12 },
  inputGroup: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#e4e4e4ff", borderRadius: 8, marginBottom: 12, paddingHorizontal: 10,
  },
  icon: { marginRight: 6 },
  input: { flex: 1, height: 40 },
  editButton: { paddingVertical: 12, borderRadius: 25, alignItems: "center", marginBottom: 10 },
  editButtonText: { fontWeight: "700" },
  btn: { marginTop: 0, paddingVertical: 12, borderRadius: 20, alignItems: "center" },
  btnText: { fontWeight: "700" },
});
