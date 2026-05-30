// src/components/ProfileButton.js
import React, { useEffect, useState } from "react";
import { TouchableOpacity, Text, Image, StyleSheet, ActivityIndicator } from "react-native";
import { useAppTheme } from "../theme/ThemeProvider";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ProfileButton({ onPress, style, useSafeTop = false, topSpacing = 0 }) {
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("User");
  const [photoURL, setPhotoURL] = useState("https://i.pravatar.cc/150?img=12");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) { setLoading(false); return; }
      try {
        const docRef = doc(db, "users", currentUser.uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          setUsername(data.username || "User");
          setPhotoURL(data.photoURL || "https://i.pravatar.cc/150?img=12");
        }
      } catch (e) {
        console.error("Error fetching user:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const extraTop = useSafeTop ? insets.top + topSpacing : topSpacing;

  if (loading) {
    return (
      <TouchableOpacity style={[styles.container, { paddingTop: extraTop }, style]}>
        <ActivityIndicator size="small" color={theme.colors.text} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.container, { paddingTop: extraTop }, style]}
      activeOpacity={0.7}
    >
      <Image source={{ uri: photoURL }} style={styles.avatar} />
      <Text style={[styles.username, { color: "#ffffff" }]} numberOfLines={1}>
        {username}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 30,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 6,
  },
  username: {
    fontSize: 16,
    fontWeight: "600",
    paddingLeft: 10,
    flexShrink: 1,
    maxWidth: 120,
  },
});
