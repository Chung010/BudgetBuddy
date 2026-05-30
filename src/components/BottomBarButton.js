// src/components/ProfileButton.js
import React, { useEffect, useState } from "react";
import {
  TouchableOpacity,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  View,
} from "react-native";
import { useAppTheme } from "../theme/ThemeProvider";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";

/**
 * Props เสริมที่ใช้ได้:
 * - size: ความสูงของปุ่ม (default 40)
 * - showName: แสดงชื่อไหม (default true)
 * - textColor: สีตัวอักษร (default อิงธีม)
 * - bgColor: สีพื้นหลังปุ่ม (default โปร่งใสเล็กน้อยอิงธีม)
 */
export default function ProfileButton({
  onPress,
  style,
  size = 40,
  showName = true,
  textColor,
  bgColor,
}) {
  const { theme } = useAppTheme();

  const [username, setUsername] = useState("User");
  const [photoURL, setPhotoURL] = useState("https://i.pravatar.cc/150?img=12");
  const [loading, setLoading] = useState(true);

  // ขนาดที่สัมพันธ์กันเพื่อให้สมส่วนทุกสกรีนหน่วย
  const avatarSize = Math.round(size * 0.72);         // อวาตาร์ ~72% ของปุ่ม
  const fontSize = Math.max(12, Math.round(size * 0.42));
  const padH = Math.round(size * 0.32);
  const padV = Math.round(size * 0.18);
  const radius = size;                                 // เป็น pill

  const fg =
    textColor ??
    (theme.name === "dark" ? "#fff" : theme.colors.text);

  const bg =
    bgColor ??
    (theme.name === "dark" ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.06)");

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        if (snap.exists()) {
          const data = snap.data() || {};
          setUsername(data.username || "User");
          setPhotoURL(data.photoURL || "https://i.pravatar.cc/150?img=12");
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const Pill = ({ children }) => (
    <View
      style={[
        styles.pill,
        {
          height: size,
          paddingHorizontal: padH,
          paddingVertical: padV,
          borderRadius: radius,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (loading) {
    return (
      <Pill>
        <ActivityIndicator size="small" color={fg} />
      </Pill>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[
        styles.pill,
        {
          height: size,
          paddingHorizontal: padH,
          paddingVertical: padV,
          borderRadius: radius,
          backgroundColor: bg,
        },
        style,
      ]}
    >
      <Image
        source={{ uri: photoURL }}
        style={{
          width: avatarSize,
          height: avatarSize,
          borderRadius: avatarSize / 2,
        }}
      />
      {showName && (
        <Text
          style={{
            color: fg,
            fontSize,
            fontWeight: "700",
            marginLeft: Math.round(size * 0.2),
            maxWidth: 140,
          }}
          numberOfLines={1}
          ellipsizeMode="tail"
        >
          {username}
        </Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
  },
});
