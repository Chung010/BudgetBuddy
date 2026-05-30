// src/components/SegmentedTabs.js
import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";

export default function SegmentedTabs({ tabs = [], value, onChange }) {
  return (
    <View style={styles.wrap}>
      {tabs.map((t) => {
        const active = t === value;
        return (
          <Pressable
            key={t}
            onPress={() => onChange?.(t)}
            style={[
              styles.segItem,
              {
                backgroundColor: active ? "#E8EEF8" : "#EEF1F5",
                borderColor: active ? "#D7E3FF" : "#EEF1F5",
              },
            ]}
          >
            <Text style={{ fontWeight: active ? "800" : "600", color: "#0f172a" }}>
              {t}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", gap: 8, marginBottom: 12 },
  segItem: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14, borderWidth: 1 },
});
