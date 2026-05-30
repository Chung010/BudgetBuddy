// src/screens/MonthSummaryScreen.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { ProgressChart } from "react-native-chart-kit";
import { Calendar } from "react-native-calendars";

import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { useAppTheme } from "../theme/ThemeProvider";
import SegmentedTabs from "../components/SegmentedTabs";
import ProfileButton from "../components/ProfileButton";

// Firestore + Auth (ไม่ยุ่ง logic)
import { collection, onSnapshot, query, where, Timestamp } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

const SummaryCard = ({ title, amount, type, theme }) => {
  let iconSource;
  if (type === "income") iconSource = require("../../assets/increase.png");
  else if (type === "expense") iconSource = require("../../assets/decrease.png");
  else iconSource = require("../../assets/wallet-money.png");

  const safeAmount = Number.isFinite(amount) ? amount : 0;

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.cardBg }]}>
      <Image source={iconSource} style={styles.icon} />
      <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
        {title}
      </Text>
      <Text style={[styles.amount, { color: theme.colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
        ฿ {safeAmount.toFixed(2)}
      </Text>
    </View>
  );
};

const CategorySummary = ({ title, data, theme, type }) => {
  const colors =
    type === "income"
      ? ["#2ecc71", "#3498db", "#f1c40f", "#e74c3c", "#9b59b6"]
      : ["#e74c3c", "#e67e22", "#f1c40f", "#3498db", "#9b59b6"];

  const totalAmount = data.reduce((sum, item) => sum + (item?.amount || 0), 0);

  return (
    <View style={[styles.categoryCard, { backgroundColor: theme.colors.cardBg }]}>
      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>{title} (บาท)</Text>
      {data.length > 0 ? (
        data.map((item, index) => {
          const amt = item?.amount || 0;
          const pct = totalAmount > 0 ? (amt / totalAmount) * 100 : 0;
          return (
            <View key={`${item.category}-${index}`} style={styles.categoryItem}>
              <View style={styles.categoryInfo}>
                <Text style={[styles.categoryNameText, { color: theme.colors.text }]}>{item.category}</Text>
                <Text style={[styles.amountText, { color: theme.colors.text }]}>{amt.toFixed(0)}</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      backgroundColor: colors[index % colors.length],
                      width: `${pct}%`,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })
      ) : (
        <Text style={[styles.noDataText, { color: theme.colors.text }]}>ยังไม่มีข้อมูลสำหรับหมวดหมู่นี้</Text>
      )}
    </View>
  );
};

const TipCard = ({ theme, tipText }) => (
  <View style={[styles.tipCard, { backgroundColor: theme.colors.cardBg }]}>
    <Text style={[styles.tipTitle, { color: theme.colors.text }]}>คำแนะนำประจำเดือน</Text>
    <Text style={[styles.tipText, { color: theme.colors.text }]}>"{tipText}"</Text>
  </View>
);

const MonthSummaryScreen = ( ) => {
  const { theme } = useAppTheme();
  const navigation = useNavigation();

  // SegmentedTabs -> สลับหน้าจอ
  const [tab, setTab] = useState("สรุป");
  const handleChangeTab = (t) => {
    setTab(t);
    if (t === "สรุป") navigation.replace("MonthSummary");
    else if (t === "สรุปรวม") navigation.replace("Summary");
  };

  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [summary, setSummary] = useState({ income: 0, expense: 0 });
  const [user, setUser] = useState(null);
  const [incomeDetails, setIncomeDetails] = useState([]);
  const [expenseDetails, setExpenseDetails] = useState([]);
  const [randomTip, setRandomTip] = useState("");

  const [activeFilter, setActiveFilter] = useState("monthly");
  const [showCalendar, setShowCalendar] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [markedDates, setMarkedDates] = useState({});

  const tips = [
    "ลองประหยัดขึ้นอีกนิด เดือนหน้าจะคล่องตัวขึ้นเยอะเลย",
    "เดือนนี้รายจ่ายเยอะไปหน่อย ลองทำอาหารกินเองหรือจดรายจ่ายดูนะ",
    "รายรับดีมาก! ลองแบ่งเงินไปออม/ลงทุนก้อนเล็ก ๆ ดู",
    "เดือนนี้สมดุลดีมาก รักษาความสม่ำเสมอแบบนี้ต่อไป",
    "ตั้งเป้าหมายการออมสำหรับเดือนหน้าไว้ล่วงหน้าเลย",
  ];
  const generateRandomTip = () => {
    const idx = Math.floor(Math.random() * tips.length);
    setRandomTip(tips[idx]);
  };

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (!u) setLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let queryDateStart, queryDateEnd;
    if (activeFilter === "monthly") {
      const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
      end.setMilliseconds(end.getMilliseconds() - 1);
      queryDateStart = Timestamp.fromDate(start);
      queryDateEnd = Timestamp.fromDate(end);
    } else if (activeFilter === "range" && startDate && endDate) {
      let s = new Date(startDate);
      let e = new Date(endDate);
      s.setHours(0, 0, 0, 0);
      e.setHours(23, 59, 59, 999);
      queryDateStart = Timestamp.fromDate(s);
      queryDateEnd = Timestamp.fromDate(e);
    } else {
      return;
    }

    const recordsRef = collection(db, "users", user.uid, "records");
    const q = query(
      recordsRef,
      where("occurredAt", ">=", queryDateStart),
      where("occurredAt", "<=", queryDateEnd)
    );

    const unsubSnap = onSnapshot(q, (snap) => {
      let totalIncome = 0;
      let totalExpense = 0;
      let incomes = {};
      let expenses = {};

      snap.forEach((doc) => {
        const d = doc.data();
        const amt = Number(d.amount) || 0;
        if (d.type === "income") {
          totalIncome += amt;
          incomes[d.category] = (incomes[d.category] || 0) + amt;
        } else if (d.type === "expense") {
          totalExpense += amt;
          expenses[d.category] = (expenses[d.category] || 0) + amt;
        }
      });

      const incomeArray = Object.keys(incomes).map((k) => ({ category: k, amount: incomes[k] }));
      const expenseArray = Object.keys(expenses).map((k) => ({ category: k, amount: expenses[k] }));

      setSummary({ income: totalIncome, expense: totalExpense });
      setIncomeDetails(incomeArray);
      setExpenseDetails(expenseArray);
      setLoading(false);
      generateRandomTip();
    });

    return () => unsubSnap();
  }, [currentDate, user, startDate, endDate, activeFilter]);

  const handleDayPress = (day) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day.dateString);
      setEndDate(null);
      setMarkedDates({
        [day.dateString]: {
          selected: true,
          startingDay: true,
          color: theme.colors.brandBlue,
          textColor: "#fff",
        },
      });
    } else {
      const newMarked = { ...markedDates };
      let s = startDate;
      let e = day.dateString;
      if (new Date(s) > new Date(e)) [s, e] = [e, s];

      newMarked[e] = {
        selected: true,
        endingDay: true,
        color: theme.colors.brandBlue,
        textColor: "#fff",
      };
      let cur = new Date(s);
      cur.setDate(cur.getDate() + 1);
      while (cur < new Date(e)) {
        const ds = cur.toISOString().slice(0, 10);
        newMarked[ds] = { selected: true, color: theme.colors.brandBlue, textColor: "#fff" };
        cur.setDate(cur.getDate() + 1);
      }
      setEndDate(day.dateString);
      setMarkedDates(newMarked);
      setActiveFilter("range");
      setShowCalendar(false);
    }
  };

  const PreviousMonth = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  };
  const NextMonth = () => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  };

  const totalIncomeAmount = summary.income || 0;
  const totalExpenseAmount = summary.expense || 0;
  const expenseRatio = totalIncomeAmount > 0 ? totalExpenseAmount / totalIncomeAmount : 0;
  const remainingRatio = totalIncomeAmount > 0 ? (totalIncomeAmount - totalExpenseAmount) / totalIncomeAmount : 0;

  const chartDataForDonut =
    totalIncomeAmount > 0
      ? {
          labels: ["รายจ่าย", "คงเหลือ"],
          data: [expenseRatio, Math.max(0, remainingRatio)],
          colors: ["#ff6b6b", "#6c5ce7"],
        }
      : { labels: ["ไม่มีข้อมูล"], data: [1], colors: ["#cccccc"] };

  const chartConfig = {
    backgroundGradientFrom: theme.colors.cardBg,
    backgroundGradientTo: theme.colors.cardBg,
    color: (opacity = 1) => `rgba(108, 92, 231, ${opacity})`,
    strokeWidth: 5,
    barPercentage: 0.8,
    decimalPlaces: 0,
  };

  const screenWidth = Dimensions.get("window").width;

  return (
    <ScreenBackground>
      <ProfileButton onPress={() => navigation.navigate("ProfileScreen")} style={{ marginRight: 10 }} />
        <WhitePanel>
          {/* Title หลักของหน้า */}
          <Text style={[styles.pageTitle, { color: theme.colors.text }]}>สรุปรายรับ - รายจ่าย</Text>

          {/* SegmentedTabs เหมือน SummaryScreen */}
          {/* <SegmentedTabs tabs={["สรุป", "สรุปรวม"]} value={tab} onChange={handleChangeTab} /> */}

          {/* แถบเลือกเดือน / ช่วงวัน */}
          <View style={[styles.monthCard, { backgroundColor: theme.colors.cardBg }]}>
            <TouchableOpacity onPress={PreviousMonth}>
              <Text style={[styles.chevron, { color: theme.colors.text }]}>{"<"}</Text>
            </TouchableOpacity>

            <Text style={[styles.monthText, { color: theme.colors.text }]}>
              {activeFilter === "monthly"
                ? currentDate.toLocaleDateString("th-TH", { month: "long", year: "numeric" })
                : startDate && endDate
                ? `${startDate} ถึง ${endDate}`
                : "เลือกช่วงวัน"}
            </Text>

            <TouchableOpacity onPress={NextMonth}>
              <Text style={[styles.chevron, { color: theme.colors.text }]}>{">"}</Text>
            </TouchableOpacity>
          </View>

          {/* Toggle รายเดือน / ช่วงวัน */}
          <View style={{ alignItems: "center" }}>
            <View style={[styles.tabsFilter, { backgroundColor: theme.colors.tapsBg }]}>
              <TouchableOpacity
                style={[
                  styles.tabPill,
                  activeFilter === "monthly" && styles.activePill,
                  activeFilter === "monthly" && { backgroundColor: theme.colors.buttonText },
                ]}
                onPress={() => setActiveFilter("monthly")}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: activeFilter === "monthly" ? theme.colors.text : "#888" },
                  ]}
                >
                  รายเดือน
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tabPill,
                  activeFilter === "range" && styles.activePill,
                  activeFilter === "range" && { backgroundColor: theme.colors.buttonText },
                ]}
                onPress={() => setShowCalendar(true)}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: activeFilter === "range" ? theme.colors.text : "#888" },
                  ]}
                >
                  ช่วงวันในเดือน
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Modal ปฏิทิน */}
          <Modal
            animationType="slide"
            transparent
            visible={showCalendar}
            onRequestClose={() => setShowCalendar(!showCalendar)}
          >
            <View style={styles.centeredView}>
              <View style={[styles.modalView, { backgroundColor: theme.colors.panelBg }]}>
                <Calendar
                  onDayPress={handleDayPress}
                  markedDates={markedDates}
                  markingType={"period"}
                  theme={{
                    backgroundColor: theme.colors.cardBg,
                    calendarBackground: theme.colors.cardBg,
                    selectedDayBackgroundColor: theme.colors.brandBlue,
                    selectedDayTextColor: "#ffffff",
                    todayTextColor: theme.colors.brandBlue,
                    dayTextColor: theme.colors.text,
                    textDisabledColor: "#d9e1e8",
                    dotColor: theme.colors.brandBlue,
                    arrowColor: theme.colors.brandBlue,
                    monthTextColor: theme.colors.text,
                    textMonthFontWeight: "bold",
                    textDayHeaderFontWeight: "bold",
                  }}
                />
                <TouchableOpacity
                  style={[styles.closeButton, { backgroundColor: theme.colors.brandBlue }]}
                  onPress={() => setShowCalendar(false)}
                >
                  <Text style={styles.closeButtonText}>ปิด</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Summary 3 การ์ด */}
          <View style={styles.summaryContainer}>
            <SummaryCard title="รายรับ" amount={summary.income} type="income" theme={theme} />
            <SummaryCard title="รายจ่าย" amount={summary.expense} type="expense" theme={theme} />
            <SummaryCard
              title="คงเหลือ"
              amount={(summary.income || 0) - (summary.expense || 0)}
              type="balance"
              theme={theme}
            />
          </View>

          {/* วงกลมอัตราส่วน */}
          <View style={[styles.blockCard, { backgroundColor: theme.colors.cardBg }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
              อัตราส่วนรายรับรายจ่าย
            </Text>

            <View style={{ alignItems: "center" }}>
              {totalIncomeAmount > 0 ? (
                <ProgressChart
                  data={chartDataForDonut}
                  width={screenWidth - 90}
                  height={220}
                  chartConfig={chartConfig}
                  hideLegend
                  backgroundColor={"transparent"}
                />
              ) : (
                <Text style={{ color: theme.colors.text, fontSize: 16 }}>ยังไม่มีข้อมูลสำหรับเดือนนี้</Text>
              )}
            </View>

            <View style={styles.descripContainer}>
              {chartDataForDonut.labels.map((label, index) => {
                const percentage = chartDataForDonut.data[index] * 100;
                const color = chartDataForDonut.colors[index];
                return (
                  <View key={`${label}-${index}`} style={styles.descripItem}>
                    <View style={[styles.descripColor, { backgroundColor: color }]} />
                    <Text style={[styles.descripText, { color: theme.colors.text }]}>
                      {label} {Number.isFinite(percentage) ? percentage.toFixed(0) : 0}%
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* หมวดหมู่ */}
          <CategorySummary title="หมวดหมู่รายรับ" data={incomeDetails} theme={theme} type="income" />
          <CategorySummary title="หมวดหมู่รายจ่าย" data={expenseDetails} theme={theme} type="expense" />

          {/* Tip */}
          {/* <TipCard theme={theme} tipText={randomTip} /> */}
        </WhitePanel>
    </ScreenBackground>
  );
};

const screenWidth = Dimensions.get("window").width;

const styles = StyleSheet.create({
  // Header บางและเรียบแบบ SummaryScreen
  headerRow: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 18, fontWeight: "700" },

  // ชื่อหน้าหลักในแผง WhitePanel
  pageTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },

  // การ์ดเลือกเดือน
  monthCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 14,
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  chevron: { fontSize: 22, fontWeight: "bold" },
  monthText: { fontSize: 16, fontWeight: "700" },

  // Toggle รายเดือน/ช่วงวัน
  tabsFilter: {
    width: "80%",
    height: 38,
    marginTop: 12,
    flexDirection: "row",
    borderRadius: 20,
    padding: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 20,
  },
  activePill: {
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  filterText: { fontSize: 14, color: "#888", textAlign: "center", fontWeight: "600" },

  // สรุป 3 การ์ด
  summaryContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 14,
  },
  card: {
    width: "32.3%",
    flexDirection: "column",
    alignItems: "center",
    borderRadius: 16,
    paddingVertical: 14,
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  icon: { width: 22, height: 22, marginBottom: 6 },
  cardTitle: { fontSize: 12, fontWeight: "700", opacity: 0.9 },
  amount: { fontWeight: "bold", fontSize: 16, marginTop: 2 },

  // บล็อกกราฟวงกลม
  blockCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 8 },

  descripContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 12,
  },
  descripItem: { flexDirection: "row", alignItems: "center" },
  descripColor: { width: 16, height: 16, borderRadius: 8, marginRight: 6 },
  descripText: { fontSize: 14, fontWeight: "bold" },

  // หมวดหมู่
  categoryCard: {
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  categoryItem: { flexDirection: "column", marginVertical: 6 },
  categoryInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  categoryNameText: { fontSize: 15, fontWeight: "700", flex: 1, marginRight: 10 },
  progressBarContainer: { height: 10, backgroundColor: "#E0E0E0", borderRadius: 5 },
  progressBar: { height: "100%", borderRadius: 5 },
  amountText: { fontSize: 15, fontWeight: "700", textAlign: "right", marginLeft: 10 },
  noDataText: { fontSize: 15, textAlign: "center", paddingVertical: 18 },

  // Tip
  tipCard: {
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    elevation: 2.5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  tipTitle: { fontSize: 15, fontWeight: "bold", marginBottom: 8 },
  tipText: { fontSize: 16, textAlign: "center", fontWeight: "600", fontStyle: "italic", lineHeight: 22 },

  // ปุ่ม Add
  addButton: {
    marginTop: 14,
    marginHorizontal: 14,
    marginBottom: 18,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  addButtonText: { fontSize: 18, fontWeight: "bold" },

  // Modal Calendar
  centeredView: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 22 },
  modalView: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    minWidth: "88%",
  },
  closeButton: { marginTop: 12, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
  closeButtonText: { color: "white", fontWeight: "bold", textAlign: "center" },
});

export default MonthSummaryScreen;
