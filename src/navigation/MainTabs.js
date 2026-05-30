// src/navigation/MainTabs.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import ListScreen from "../screens/ListScreen";
import IncomeExpenseForm from "../screens/IncomeExpenseForm";
import SummaryScreen from "../screens/SummaryScreen";
import MonthSummaryScreen from "../screens/MonthSummaryScreen";
import { useAppTheme } from "../theme/ThemeProvider";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const { theme } = useAppTheme();

  return (
    <Tab.Navigator
      initialRouteName="SummaryTab"
      screenOptions={({ route }) => ({
        headerShown: false, // ระบบของคุณไม่มี header
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.muted,
        tabBarStyle: {
          backgroundColor: theme.colors.tabBg,
          borderTopColor: theme.colors.panelBorder,
          height: 60,
          paddingBottom: 6,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = "ellipse";
          switch (route.name) {
            case "ListTab":
              iconName = "list";
              break;
            case "AddTab":
              iconName = "add-circle";
              break;
            case "SummaryTab":
              iconName = "stats-chart";
              break;
            case "MonthSummaryTab":
              iconName = "calendar";
              break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      {/* ✅ รายการ */}
      <Tab.Screen
        name="ListTab"
        component={ListScreen}
        options={{ title: "รายการ" }}
      />

      {/* ✅ เพิ่มรายการ */}
      <Tab.Screen
        name="AddTab"
        component={IncomeExpenseForm}
        options={{ title: "เพิ่มรายการ" }}
      />

      {/* ✅ สรุปรวม (รวมทั้งแอป) */}
      <Tab.Screen
        name="SummaryTab"
        component={SummaryScreen}
        options={{ title: "สรุปรวม" }}
      />

      {/* ✅ สรุปรายเดือน (ให้โชว์แท็บด้วย) */}
      <Tab.Screen
        name="MonthSummaryTab"
        component={MonthSummaryScreen}
        options={{ title: "สรุป" }}
      />
    </Tab.Navigator>
  );
}
