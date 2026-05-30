// src/components/ScreenBackground.js
import React from "react";

import { View, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppTheme } from "../theme/ThemeProvider";

export function ScreenBackground({ children }) {
  const { theme } = useAppTheme();
  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: theme.colors.screenBg }]}
      edges={["top", "left", "right", "bottom"]}
    >
      <View style={[styles.bg, { backgroundColor: theme.colors.screenBg }]} />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function WhitePanel({ children, style }) {

  const { theme } = useAppTheme();
  return (
    <View
      style={[
        styles.whitePanel,
        {
          backgroundColor: theme.colors.panelBg,
          borderColor: theme.colors.panelBorder,
          shadowColor: theme.colors.shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bg: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  scroll: {
    flexGrow: 1,
  },
  whitePanel: {
    flex: 1, // ✅ บังคับให้ยืดลงล่างเสมอ
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginHorizontal: 14,
    marginTop: 48,
    padding: 20,
    borderWidth: 1,

    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
});
