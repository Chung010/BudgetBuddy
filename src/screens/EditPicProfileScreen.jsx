// src/screens/EditPicProfileScreen.jsx
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../theme/ThemeProvider";
import { useNavigation } from "@react-navigation/native";

export default function EditPicProfileScreen() {
  const [image, setImage] = useState(null);
   const { theme, toggle, mode } = useAppTheme();
  const navigation = useNavigation();

  // ✅ เลือกรูปจากเครื่อง
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaType.Images, // 👉 เปลี่ยนเป็น ImagePicker.MediaType
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error("Image picker error:", err);
      Alert.alert("Error", "Cannot open image picker");
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
              </TouchableOpacity>
      <Text style={styles.title}>Edit Profile Picture (Demo)</Text>

      {/* Preview รูปที่เลือก */}
      {image ? (
        <Image source={{ uri: image }} style={styles.preview} />
      ) : (
        <Text style={{ marginBottom: 20, color: "#666" }}>
          No image selected
        </Text>
      )}

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>Choose Image</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20 },
  preview: { width: 200, height: 200, borderRadius: 100, marginBottom: 20 },
  button: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#007AFF",
    marginVertical: 10,
    width: 200,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "bold" },
});
