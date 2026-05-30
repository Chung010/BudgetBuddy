import React, { createContext, useContext, useMemo, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance } from "react-native";
import { lightTheme, darkTheme } from "./themes";

const ThemeContext = createContext({ theme: lightTheme, setMode: (_m) => {}, toggle: () => {} });

export function AppThemeProvider({ children }) {
  const [mode, setMode] = useState(null); // 'light' | 'dark' | null (ยังไม่โหลด)

  // โหลดธีมที่ผู้ใช้เลือกไว้
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("appThemeMode"); // 'light'|'dark'
      if (saved === "light" || saved === "dark") setMode(saved);
      else {
        // ถ้าไม่เคยเลือก ให้ตามระบบครั้งแรก (แต่มีแค่ 2 ตัวเลือกที่ UI)
        const system = Appearance.getColorScheme();
        setMode(system === "dark" ? "dark" : "light");
      }
    })();
  }, []);

  const setModePersist = async (m) => {
    setMode(m);
    await AsyncStorage.setItem("appThemeMode", m);
  };

  const value = useMemo(() => {
    const theme = mode === "dark" ? darkTheme : lightTheme;
    return {
      theme,
      mode: mode || "light",
      setMode: setModePersist,
      toggle: () => setModePersist(mode === "dark" ? "light" : "dark"),
    };
  }, [mode]);

  if (!mode) return null; // ยังโหลดธีม — ให้ App.js render อะไรเบาๆระหว่างรอได้

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
