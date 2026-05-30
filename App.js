// App.js
import React, { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import "./src/lib/firebase";
import { auth } from "./src/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { saveUserData } from "./src/services/userService";

// ✅ ใช้ MainTabs เป็นโฮมหลังล็อกอิน
import MainTabs from "./src/navigation/MainTabs";

// Auth screens
import SignInScreen from "./src/screens/SignInScreen";
import SignUpScreen from "./src/screens/SignUpScreen";

// ✅ หน้ารวมสรุปรายเดือนใหม่ + หน้าสรุป/เพิ่มรายการ
import MonthSummaryScreen from "./src/screens/MonthSummaryScreen";
import SummaryScreen from "./src/screens/SummaryScreen";
import IncomeExpenseForm from "./src/screens/IncomeExpenseForm";

// Screens ที่อยู่นอกแท็บ (เรียกจากในแท็บผ่าน navigate ได้)
import ListScreen from "./src/screens/ListScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import EditScreen from "./src/screens/EditScreen";
import EditPicProfileScreen from "./src/screens/EditPicProfileScreen";

import { AppThemeProvider, useAppTheme } from "./src/theme/ThemeProvider";

const Stack = createNativeStackNavigator();

function RootNav() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const { theme } = useAppTheme();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u ?? null);
      if (u) {
        await saveUserData(u.uid, {
          email: u.email,
          lastLoginAt: new Date().toISOString(),
        });
      }
      if (initializing) setInitializing(false);
    });
    return unsub;
  }, [initializing]);

  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  const navTheme = theme.name === "dark" ? DarkTheme : DefaultTheme;

  return (
    <>
      <StatusBar style={theme.name === "dark" ? "light" : "dark"} />
      <NavigationContainer theme={navTheme}>
        {user ? (
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="MainTabs">
            <Stack.Screen name="MainTabs" component={MainTabs} />

            {/* ⛔️ ลบสองบรรทัดนี้ทิ้ง (อยู่นอกแท็บทำให้ไม่เห็น tab bar)
      <Stack.Screen name="MonthSummary" component={MonthSummaryScreen} />
      <Stack.Screen name="Summary" component={SummaryScreen} />
      */}

            {/* หน้าที่ “ซ้อนทับ” จากในแท็บ ยังอยู่ใน Root Stack ได้ตามเดิม */}
            <Stack.Screen name="IncomeExpenseForm" component={IncomeExpenseForm} />

            {/* ชื่อ route ให้ตรงกับที่คุณ navigate */}
            <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
            <Stack.Screen name="Edit" component={EditScreen} />
            <Stack.Screen name="EditPicProfile" component={EditPicProfileScreen} />
          </Stack.Navigator>
        ) : (
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="SignIn">
            <Stack.Screen name="SignIn" component={SignInScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <RootNav />
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
