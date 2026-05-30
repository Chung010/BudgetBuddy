// src/screens/SummaryScreen.js
import React, { useState, useEffect } from "react";
import {
  View, Text, Pressable, StyleSheet, Dimensions,
  TouchableWithoutFeedback, ActivityIndicator, ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BarChart } from "react-native-chart-kit";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { useAppTheme } from "../theme/ThemeProvider";
import ProfileButton from "../components/ProfileButton";
// import SegmentedTabs from "../components/SegmentedTabs";

import { db, auth } from "../lib/firebase";
import { collection, query, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const monthsTH = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

const CAT_OPTIONS = [
  { key: "all", label: "ทั้งหมด", kind: "all" },
  { key: "อาหาร", label: "อาหาร", kind: "expense" },
  { key: "เดินทาง", label: "เดินทาง", kind: "expense" },
  { key: "บันเทิง", label: "บันเทิง", kind: "expense" },
  { key: "ช้อปปิ้ง", label: "ช้อปปิ้ง", kind: "expense" },
  { key: "จ่ายบิล", label: "จ่ายบิล", kind: "expense" },
  { key: "ค่าจ้าง", label: "ค่าจ้าง", kind: "expense" },
  { key: "การลงทุน", label: "การลงทุน", kind: "expense" },
  { key: "อื่นๆ(รายจ่าย)", label: "อื่นๆ(รายจ่าย)", kind: "expense" },
  { key: "ออม", label: "ออม", kind: "income" },
  { key: "เงินเดือน", label: "เงินเดือน", kind: "income" },
  { key: "อื่นๆ(รายรับ)", label: "อื่นๆ(รายรับ)", kind: "income" },
];

const CAT_ALIAS = {
  "อาหาร": ["อาหาร", "ของกิน", "กินข้าว", "ข้าว", "กับข้าว", "อาหารเช้า", "กลางวัน", "เย็น", "ขนม", "เครื่องดื่ม", "น้ำ", "น้ำอัดลม", "กาแฟ", "ชา", "ร้านอาหาร", "สั่งอาหาร", "food", "foods", "meal", "meals", "eat", "eats", "eating", "snack", "drink", "drinks", "beverage", "coffee", "tea", "cafe", "restaurant", "delivery", "takeaway", "take-out", "grabfood", "foodpanda", "lineman"],
  "เดินทาง": ["เดินทาง", "ขนส่ง", "รถ", "แท็กซี่", "taxi", "วิน", "มอเตอร์ไซค์รับจ้าง", "รถสองแถว", "บขส", "รถทัวร์", "รถไฟ", "train", "bts", "mrt", "เครื่องบิน", "flight", "ตั๋ว", "grab", "bolt", "maxim", "bus", "parking", "ที่จอดรถ", "ทางด่วน", "น้ำมัน", "เชื้อเพลิง", "fuel", "gas"],
  "บันเทิง": ["บันเทิง", "เติมเกม", "topup", "game", "roblox", "steam", "netflix", "spotify", "หนัง", "movie", "โรงหนัง", "cinema", "ของเล่น", "toy", "manga", "anime", "การ์ตูน", "บัตรเกม", "เพลิน"],
  "ช้อปปิ้ง": ["ช้อปปิ้ง", "shopping", "ช็อป", "เสื้อ", "เสื้อผ้า", "กางเกง", "รองเท้า", "กระเป๋า", "แฟชั่น", "เครื่องประดับ", "ห้าง", "mall", "lazada", "shopee", "central", "robinson", "uniqlo", "hm"],
  "จ่ายบิล": ["จ่ายบิล", "บิล", "ค่าไฟ", "ไฟฟ้า", "ค่าน้ำ", "น้ำประปา", "ค่าอินเทอร์เน็ต", "ค่าเน็ต", "ค่าโทร", "ค่าเช่า", "ค่าเช่าห้อง", "ค่าสาธารณูปโภค", "true", "ais", "dtac", "tot", "fttx", "electric", "electricity", "water", "internet", "wifi", "rent", "utility", "utilities", "bill", "mobile"],
  "ค่าจ้าง": ["ค่าจ้าง", "ว่าจ้าง", "จ้างงาน", "ค่าส่งของ", "บริการ", "service", "service fee", "ค่าแรง", "ค่าช่าง", "ค่าซ่อม", "ค่าแท็กซี่คนงาน", "ค่าทำความสะอาด", "ค่านายหน้า", "commission", "hire"],
  "การลงทุน": ["การลงทุน", "ลงทุน", "ซื้อหุ้น", "หุ้น", "stock", "stocks", "usstock", "ซื้อกองทุน", "กองทุน", "mutual fund", "dca", "etf", "ทอง", "ทองคำ", "crypto", "bitcoin", "coin", "option", "future", "set", "tfex", "scb", "kbank", "krungsri", "กองทุนรวม", "ตราสารหนี้", "พันธบัตร"],
  "ออม": ["ออม", "ออมเงิน", "ฝาก", "ฝากเงิน", "saving", "savings", "save", "เก็บเงิน", "โอนเข้ากระปุก", "piggy"],
  "เงินเดือน": ["เงินเดือน", "salary", "รายได้ประจำ", "ค่าตัว", "ค่าจ้างประจำ", "payroll"],
  "อื่นๆ(รายรับ)": ["other income", "etc income", "misc income", "อื่นๆ รายรับ", "รายรับอื่น"],
  "อื่นๆ(รายจ่าย)": ["other expense", "etc expense", "misc expense", "อื่นๆ รายจ่าย", "รายจ่ายอื่น"],
};

const EXPENSE_KEYS = ["อาหาร", "เดินทาง", "บันเทิง", "ช้อปปิ้ง", "จ่ายบิล", "ค่าจ้าง", "การลงทุน"];
const INCOME_KEYS = ["เงินเดือน", "ออม"];

const zeros12 = () => Array(12).fill(0);
const sum = (a) => a.reduce((s, v) => s + v, 0);
const maxIdx = (arr) => arr.reduce((m, v, i) => (v > arr[m] ? i : m), 0);
const thaiToGregorian = (thaiYear) => thaiYear - 543;

function getYearMonth(anyDate) {
  if (anyDate && typeof anyDate === "object" && typeof anyDate.toDate === "function") {
    const d = anyDate.toDate();
    return { y: d.getFullYear(), m: d.getMonth() };
  }
  if (anyDate instanceof Date && !isNaN(anyDate)) {
    return { y: anyDate.getFullYear(), m: anyDate.getMonth() };
  }
  if (typeof anyDate === "number") {
    const d = new Date(anyDate < 10_000_000_000 ? anyDate * 1000 : anyDate);
    if (!isNaN(d)) return { y: d.getFullYear(), m: d.getMonth() };
  }
  const s = String(anyDate ?? "").trim(); if (!s) return { y: null, m: null };
  const parts = s.split(/[-/]/); if (parts.length < 2) return { y: null, m: null };
  const y = parseInt(parts[0], 10); const mm = parseInt(parts[1], 10);
  if (Number.isNaN(y) || Number.isNaN(mm)) return { y: null, m: null };
  return { y, m: Math.max(0, Math.min(11, mm - 1)) };
}

const norm = (v) =>
  String(v ?? "")
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[“”"‘’']/g, "")
    .toLowerCase()
    .replace(/\s+/g, "");

const includesAny = (text, keywords) => {
  const t = norm(text);
  return keywords.some(k => t.includes(norm(k)));
};

function rowMatchesCategory(row, catKey) {
  if (catKey === "all") return true;
  const wantKind = CAT_OPTIONS.find(c => c.key === catKey)?.kind ?? "all";
  if (wantKind !== "all" && row.type !== wantKind) return false;

  const catWords = CAT_ALIAS[catKey] || [];
  const fields = [row.category, row.note, row.title, row.name].filter(Boolean);

  if (fields.some(f => norm(f) === norm(catKey))) return true;

  if (catKey === "อื่นๆ(รายรับ)") {
    if (row.type !== "income") return false;
    const isKnown = INCOME_KEYS.some(key => fields.some(f => includesAny(f, CAT_ALIAS[key] || [key])));
    return !isKnown;
  }
  if (catKey === "อื่นๆ(รายจ่าย)") {
    if (row.type !== "expense") return false;
    const isKnown = EXPENSE_KEYS.some(key => fields.some(f => includesAny(f, CAT_ALIAS[key] || [key])));
    return !isKnown;
  }

  return fields.some(f => includesAny(f, [...catWords, catKey]));
}

export default function SummaryScreen({ navigation }) {
  const { theme } = useAppTheme();

  // ---- palette จาก theme (มี fallback)
  const C = {
    text: theme?.colors?.text ?? "#0f172a",
    subtext: theme?.colors?.muted ?? "#64748b",
    primary: theme?.colors?.primary ?? "#2A6EF1",
    success: theme?.colors?.success ?? "#1FA84F",
    successAlt: theme?.colors?.success ?? "#2DA44E",
    danger: theme?.colors?.danger ?? "#E23D3D",
    accent: theme?.colors?.accent ?? "#1f6feb",
    cardBg: theme?.colors?.cardBg ?? theme?.colors?.panelBg ?? "#ffffff",
    surface: theme?.colors?.surface ?? "#f5f7fb",
    border: theme?.colors?.panelBorder ?? "#E6EAF2",
    gridLine: theme?.colors?.gridLine ?? "#EAEFF6",
  };

  const [tab, setTab] = useState("สรุปรวม");
  const handleChangeTab = (t) => {
    setTab(t);
    if (t === "สรุป") navigation.replace("MonthSummary");
    else if (t === "สรุปรวม") navigation.replace("Summary");
  };

  const [year, setYear] = useState(2568); // พ.ศ.
  const [cat, setCat] = useState(CAT_OPTIONS[0]);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, w: 180, h: 36 });

  const [rows, setRows] = useState([]);
  const [data, setData] = useState({ income: zeros12(), expense: zeros12() });
  const [loading, setLoading] = useState(true);
  const [topIncomeCategory, setTopIncomeCategory] = useState("-");
  const [uid, setUid] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUid(u?.uid ?? null));
    return () => unsub();
  }, []);

  useEffect(() => {
    setLoading(true); setRows([]); setTopIncomeCategory("-");
    if (!uid) { setLoading(false); return; }

    const gYear = thaiToGregorian(year);
    const qRef = query(collection(db, "users", uid, "records"));
    const unsub = onSnapshot(
      qRef,
      (snap) => {
        const next = [];
        const incomeByCat = new Map();

        snap.forEach((doc) => {
          const d = doc.data(); if (!d) return;
          const { y, m } = getYearMonth(d.occurredAt);
          if (y !== gYear || m == null) return;

          const amount = Number(d.amount ?? 0) || 0;
          const type = String(d.type || "").toLowerCase();
          const category = String(d.category ?? "ไม่ระบุ");
          const title = String(d.title ?? d.name ?? "");
          const note = String(d.note ?? d.memo ?? d.desc ?? "");

          next.push({ m, amount, type, category, title, note });
          if (type === "income") incomeByCat.set(category, (incomeByCat.get(category) || 0) + amount);
        });

        let topCat = "-"; let topVal = -1;
        incomeByCat.forEach((v, k) => { if (v > topVal) { topVal = v; topCat = k; } });

        setRows(next);
        setTopIncomeCategory(topCat);
        setLoading(false);
      },
      (err) => { console.warn("Firestore error:", err?.message); setRows([]); setLoading(false); }
    );
    return () => unsub();
  }, [year, uid]);

  useEffect(() => {
    const inc = zeros12(); const exp = zeros12();
    const filtered = rows.filter(r => rowMatchesCategory(r, cat.key));
    filtered.forEach((r) => {
      if (r.type === "income") inc[r.m] += r.amount;
      else if (r.type === "expense") exp[r.m] += r.amount;
    });
    setData({ income: inc, expense: exp });
  }, [rows, cat]);

  const incomeYear = sum(data.income);
  const expenseYear = sum(data.expense);
  const remain = incomeYear - expenseYear;
  const maxIncomeMonth = monthsTH[maxIdx(data.income)];
  const maxExpenseMonth = monthsTH[maxIdx(data.expense)];

  const chartLabels = [...monthsTH, ""];
  const width = Dimensions.get("window").width - 24;
  const winner = data.income.map((inc, i) => Math.max(inc, data.expense[i]));
  const winnerPadded = [...winner, 0];
  const winnerColors = data.income.map((inc, i) => inc >= data.expense[i] ? (() => C.success) : (() => C.danger));
  const winnerColorsPadded = [...winnerColors, () => "transparent"];

  const openDropdown = () => setOpen(true);
  const closeDropdown = () => setOpen(false);
  const onPickCategory = (item) => { setCat(item); closeDropdown(); };

  return (
    <ScreenBackground>
      {/* ขยับลงเล็กน้อยด้วย marginTop; ถ้าใช้ SafeAreaView ครอบทั้งหน้าก็ไม่จำเป็น */}
      <ProfileButton onPress={() => navigation.navigate("ProfileScreen")} style={{ marginTop: 6, marginRight: 10 }} />

      <WhitePanel>
        <Text style={[styles.pageTitle, { color: theme.colors.text }]}>บันทึกรายรับ - รายจ่าย</Text>

        {/* <SegmentedTabs tabs={["สรุป","สรุปรวม"]} value={tab} onChange={handleChangeTab} /> */}

        {/* ปี */}
        <View style={[styles.yearRow, { borderColor: C.border, backgroundColor: C.cardBg }]}>
          <Pressable onPress={() => setYear((y) => y - 1)} style={styles.yearBtn}>
            <Ionicons name="chevron-back" size={20} color={theme.colors.text} />
          </Pressable>
          <Text style={[styles.yearText, { color: theme.colors.text }]}>{year}</Text>
          <Pressable onPress={() => setYear((y) => y + 1)} style={styles.yearBtn}>
            <Ionicons name="chevron-forward" size={20} color={C.text} />
          </Pressable>
        </View>

        {/* Filter */}
        <View style={styles.filterRow}>
          <Text style={{ color: theme.colors.text, fontWeight: "700" }}>หมวดหมู่</Text>
          <Pressable
            onLayout={(e) => {
              const { x, y, width, height } = e.nativeEvent.layout;
              setAnchor({ x, y, w: width, h: height });
            }}
            onPress={openDropdown}
            style={[styles.selectBox, { borderColor: C.border, backgroundColor: C.cardBg }]}
          >
            <Text style={{ color: theme.colors.text, fontWeight: "700" }}>{cat.label}</Text>
            <Ionicons name="chevron-down" size={18} color={C.subtext} />
          </Pressable>
        </View>

        {/* KPI cards */}
        <View style={styles.cardsWrap}>
          <KpiCard C={C} tone="success" label="รายรับต่อปี" value={`฿ ${incomeYear.toLocaleString()}`} />
          <KpiCard C={C} tone="danger" label="รายจ่ายต่อปี"  value={`฿ ${expenseYear.toLocaleString()}`} />
          <KpiCard C={C} tone="success" label="รายรับสูงสุด" value={maxIncomeMonth} icon="calendar" />
          <KpiCard C={C} tone="danger" label="รายจ่ายสูงสุด" value={maxExpenseMonth} icon="calendar" />
          <KpiCard C={C} tone="success" label="ได้รายรับสูงสุด" value={cat.key === "all" ? topIncomeCategory : cat.label} icon="document-text" />
        </View>


        {/* Chart */}
        <View style={[styles.cardBox, { backgroundColor: C.cardBg, borderColor: C.border }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.text, marginBottom: 10 }]}>
            {cat.key === "all" ? "รายรับ-รายจ่าย" : `กรอง: ${cat.label}`} ปี <Text style={{ fontWeight: "800" }}>{year}</Text>
          </Text>

          {loading ? (
            <View style={{ height: 220, alignItems: "center", justifyContent: "center" }}>
              <ActivityIndicator />
            </View>
          ) : (
            <View style={styles.chartClip}>
              <BarChart
                width={width}
                height={220}
                data={{ labels: chartLabels, datasets: [{ data: winnerPadded, colors: winnerColorsPadded, withDots: false }] }}
                withCustomBarColorFromData
                flatColor={false}
                withInnerLines
                withHorizontalLabels
                fromZero
                showBarTops={false}
                chartConfig={{
                  backgroundGradientFrom: C.cardBg,
                  backgroundGradientTo: C.cardBg,
                  decimalPlaces: 0,
                  color: () => theme.colors.text,
                  labelColor: () => C.subtext,
                  barPercentage: 0.55,
                  propsForBackgroundLines: { stroke: C.gridLine },
                  formatYLabel: (v) => {
                    const n = Number(v);
                    return n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`;
                  },
                }}
                style={{ borderRadius: 0 }}
              />
            </View>
          )}

          <View style={styles.totalRow}>
            <LegendDot color={C.success} label={`รายรับ  ฿ ${incomeYear.toLocaleString()}`} />
            <LegendDot color={C.danger} label={`รายจ่าย  ฿ ${expenseYear.toLocaleString()}`} />
            <LegendDot color={C.accent} label={`คงเหลือ  ฿ ${remain.toLocaleString()}`} />
          </View>
        </View>

        {/* Dropdown */}
        {open && (
          <>
            <TouchableWithoutFeedback onPress={closeDropdown}>
              <View style={StyleSheet.absoluteFill} />
            </TouchableWithoutFeedback>
            <View
              style={[
                styles.dropdown,
                {
                  position: "absolute",
                  top: anchor.y + anchor.h + 6,
                  left: anchor.x,
                  width: Math.max(160, anchor.w),
                  backgroundColor: C.cardBg,
                  borderColor: C.border,
                  zIndex: 9999,
                  elevation: 12,
                },
              ]}
            >
              <ScrollView style={{ maxHeight: 320 }} nestedScrollEnabled>
                {CAT_OPTIONS.map((item) => {
                  const active = item.key === cat.key;
                  return (
                    <Pressable
                      key={item.key}
                      onPress={() => onPickCategory(item)}
                      style={[styles.dropdownItem, active && { backgroundColor: theme?.colors?.hover ?? "#EFEFF3" }]}
                    >
                      <Text style={{ color:theme.colors.text, fontWeight: "700" }}>{item.label}</Text>
                      {active && <Ionicons name="checkmark" size={18} color={C.primary} />}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          </>
        )}
      </WhitePanel>
    </ScreenBackground>
  );
}

/* ---------- Sub components ---------- */
function KpiCard({ C, tone = "neutral", label, value, icon }) {
  const toneColor =
    tone === "success" ? (C.successAlt ?? C.success) :
    tone === "danger"  ? C.danger :
    tone === "info"    ? C.primary :
    theme.colors.text;

  return (
    <View style={[
      styles.kpiBox,
      { backgroundColor: C.cardBg, borderColor: C.border }
    ]}>
      <View style={[styles.iconCircle, { borderColor: toneColor, backgroundColor: C.cardBg }]}>
        <Ionicons name={icon || "radio-button-on"} size={18} color={toneColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.kpiLabel, { color: C.subtext }]}>{label}</Text>
        <Text style={[styles.kpiValue, { color: toneColor }]}>{value}</Text>
      </View>
    </View>
  );
}


function LegendDot({ color, label }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 6, backgroundColor: color }} />
      <Text style={{ fontWeight: "700", color: color }}>{label}</Text>
    </View>
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  pageTitle: { fontSize: 22, fontWeight: "bold", marginBottom: 12 },

  yearRow: {
    marginTop: 6, marginBottom: 10, height: 48, borderRadius: 16, borderWidth: 1,
    alignItems: "center", justifyContent: "space-between", flexDirection: "row", paddingHorizontal: 8,
  },
  yearBtn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  yearText: { fontSize: 20, fontWeight: "800" },

  filterRow: { marginTop: 6, marginBottom: 6, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },

  selectBox: {
    height: 36, minWidth: 160, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8,
  },

  cardsWrap: { marginTop: 10, gap: 12 },
  kpiBox: {
    flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, borderWidth: 1,
    shadowOpacity: 0.06, shadowRadius: 10, elevation: 2,
  },
  iconCircle: {
    width: 34, height: 34, borderRadius: 20, borderWidth: 2, alignItems: "center", justifyContent: "center",
    marginRight: 4, backgroundColor: "#fff",
  },
  kpiLabel: { fontSize: 13, fontWeight: "700", color: "#64748b" },
  kpiValue: { fontSize: 18, fontWeight: "800" },

  cardBox: { marginTop: 14, padding: 14, borderRadius: 16, borderWidth: 1 },
  cardTitle: { fontSize: 16, fontWeight: "800", marginBottom: 8 },

  totalRow: { marginTop: 10, flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 10 },

  dropdown: { maxHeight: 320, borderRadius: 12, borderWidth: 1, overflow: "hidden" },

  dropdownItem: {
    paddingHorizontal: 12, paddingVertical: 12, flexDirection: "row",
    alignItems: "center", justifyContent: "space-between",
  },

  chartClip: { borderRadius: 12, overflow: "hidden", backgroundColor: "#fff" },
});
