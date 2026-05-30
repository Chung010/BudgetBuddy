// src/screens/EditScreen.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme/ThemeProvider";
import { auth } from "../lib/firebase";
import { getUserData, updateUserData } from "../services/userService";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";

export default function EditScreen({ navigation }) {
  const { theme } = useAppTheme();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid) return;
        const data = await getUserData(uid);
        if (data) {
          setUsername(data.username || "");
          setEmail(data.email || "");
        }
      } catch (err) {
        console.log("Error loading user:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const uid = auth.currentUser?.uid;
      if (!uid) return;

      await updateUserData(uid, { username, email });
      Alert.alert("Success", "Profile updated successfully");
      navigation.goBack();
    } catch (err) {
      console.error("Error updating profile:", err);
      Alert.alert("Error", "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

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
        <Text style={[styles.headerText, { color: theme.colors.text }]}>Edit Profile</Text>
      </View>

      {/* Input Fields */}
      <View style={styles.form}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Username</Text>
        <TextInput
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.buttonBg }]}
          value={username}
          onChangeText={setUsername}
          placeholder="Enter username"
          placeholderTextColor={theme.colors.textMuted}
        />

        <Text style={[styles.label, { color: theme.colors.text }]}>Email</Text>
        <TextInput
          style={[styles.input, { color: theme.colors.text, borderColor: theme.colors.buttonBg}]}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter email"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="email-address"
        />
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: theme.colors.buttonBg }]}
        onPress={handleSave}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={[styles.saveButtonText, {color: theme.colors.buttonText}]}>Save Changes</Text>
        )}
      </TouchableOpacity>
    </View>
    </View>
              </WhitePanel>
            </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 5 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 0,
    marginBottom: 20,
  },
  headerText: { fontSize: 20, fontWeight: "bold", marginLeft: 10 },
  form: { marginTop: 20 },
  label: { fontSize: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 25,
    alignItems: "center",
  },
  saveButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
