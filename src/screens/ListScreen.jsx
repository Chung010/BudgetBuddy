// src/screens/ListScreen.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Switch,
  Animated,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { useAppTheme } from "../theme/ThemeProvider";
import BottomBarButton from "../components/BottomBarButton";
import ProfileButton from "../components/ProfileButton";
import { useNavigation } from "@react-navigation/native";
import { collection, onSnapshot, query, orderBy, doc, deleteDoc } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "../lib/firebase";

const monthsTH = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];

export default function ListScreen({ userId }) {
  const { theme } = useAppTheme();
  const navigation = useNavigation();

  const [activeTab, setActiveTab] = useState("รายการ");
  const fade = useRef(new Animated.Value(1)).current;

  const now = new Date();
  const [monthIndex, setMonthIndex] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterIncome, setFilterIncome] = useState(true);
  const [filterExpense, setFilterExpense] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const toSafeDate = (v) => {
    try {
      if (!v) return null;
      if (v?.toDate) return v.toDate();
      if (v instanceof Date) return v;
      if (typeof v === "number") {
        const d = new Date(v);
        return isNaN(d) ? null : d;
      }
      if (typeof v === "string") {
        const d = new Date(v);
        return isNaN(d) ? null : d;
      }
      return null;
    } catch {
      return null;
    }
  };
  const toThaiType = (raw) => {
    const s = String(raw || "").toLowerCase();
    if (s.includes("income") || s.includes("รับ")) return "รายรับ";
    return "รายจ่าย";
  };

  useEffect(() => {
    const auth = getAuth();
    const uid = userId || auth.currentUser?.uid;
    if (!uid) {
      setLoading(false);
      return;
    }

    const col = collection(db, "users", uid, "records");
    const qy = query(col, orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      qy,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data() || {};
          const rawDate = data.occurredAt ?? data.date ?? data.createdAt;
          const occurredAtDate = toSafeDate(rawDate);
          return {
            id: d.id,
            ...data,
            type: toThaiType(data.type),
            amount: Number(data.amount) || 0,
            occurredAtDate,
            dateText: occurredAtDate
              ? occurredAtDate.toLocaleDateString("th-TH", {
                  day: "numeric",
                  month: "short",
                  year: "2-digit",
                })
              : "-",
            title: String(data.title || data.note || data.category || "").trim(),
            category: String(data.category || "").trim(),
          };
        });
        setRecords(list);
        setLoading(false);
      },
      (err) => {
        console.log("onSnapshot error:", err?.message);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [userId]);

  const changeMonth = (dir) => {
    let mi = monthIndex + dir;
    let y = year;
    if (mi < 0) {
      mi = 11;
      y -= 1;
    } else if (mi > 11) {
      mi = 0;
      y += 1;
    }
    Animated.sequence([
      Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    setMonthIndex(mi);
    setYear(y);
  };

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return records
      .filter((r) => {
        if (!(r.occurredAtDate instanceof Date)) return false;
        const m = r.occurredAtDate.getMonth();
        const y = r.occurredAtDate.getFullYear();
        if (m !== monthIndex || y !== year) return false;
        if (!filterIncome && r.type === "รายรับ") return false;
        if (!filterExpense && r.type === "รายจ่าย") return false;
        if (selectedCategories.length > 0) {
          if (!selectedCategories.includes(r.category)) return false;
        }
        if (q.length > 0) {
          const hay =
            `${r.title} ${r.category} ${r.type} ${r.amount} ${r.dateText}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.occurredAtDate?.getTime?.() ?? 0) - (a.occurredAtDate?.getTime?.() ?? 0));
  }, [records, monthIndex, year, searchText, filterIncome, filterExpense, selectedCategories]);

  const deleteRecord = async (id) => {
    try {
      const auth = getAuth();
      const uid = userId || auth.currentUser?.uid;
      if (!uid) return;

      await deleteDoc(doc(db, "users", uid, "records", id));
      setDeleteTarget(null);
    } catch (err) {
      console.log("delete error:", err.message);
    }
  };

  const Row = ({ item }) => {
    const isIncome = item.type === "รายรับ";
    return (
      <View
        style={[
          styles.row,
          { backgroundColor: theme.colors.panelBg, borderColor: theme.colors.panelBorder },
        ]}
      >
        <View style={styles.rowLeft}>
          <Ionicons
            name={isIncome ? "arrow-down-circle" : "arrow-up-circle"}
            size={22}
            color={isIncome ? "#2e7d32" : "#b00020"}
            style={{ marginRight: 10 }}
          />
          <View>
            <Text style={[styles.rowTitle, { color: theme.colors.text }]}>
              {item.title || (isIncome ? "รายรับ" : "รายจ่าย")}
            </Text>
            <Text style={[styles.rowSub, { color: theme.colors.textMuted }]}>{item.dateText}</Text>
          </View>
        </View>
        <View style={styles.rowRight}>
          <Text style={[styles.rowAmount, { color: theme.colors.text }]}>
            {item.amount.toLocaleString("th-TH", { minimumFractionDigits: 2 })}
          </Text>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("IncomeExpenseForm", {
                recordId: item.id,
                record: item,
              })
            }
          >
            <Ionicons name="create-outline" size={18} color={theme.colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={theme.colors.text} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScreenBackground>
      <ProfileButton onPress={() => navigation.navigate("ProfileScreen")} style={{ marginRight: 10 }} />

      <WhitePanel>
        {/* Tabs */}
        {/* Month Picker */}
        <Animated.View style={{ opacity: fade }}>
          <View style={[styles.monthBox, { borderColor: theme.colors.panelBorder }]}>
            <TouchableOpacity
              style={[styles.monthArrow]}
              onPress={() => changeMonth(-1)}
            >
              <Ionicons name="chevron-back" size={40} color={theme.colors.text} />
            </TouchableOpacity>
            <Text style={[styles.monthText, { color: theme.colors.text }]}>
              {monthsTH[monthIndex]}. {year}
            </Text>
            <TouchableOpacity
              style={[styles.monthArrow]}
              onPress={() => changeMonth(1)}
            >
              <Ionicons name="chevron-forward" size={40} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Search + Filter */}
        <View style={styles.searchRow}>
          <View style={[styles.searchWrap, { backgroundColor: theme.colors.fieldBg, borderColor: theme.colors.panelBorder }]}>
            <Ionicons name="search" size={18} color={theme.colors.textMuted} />
            <TextInput
              placeholder="ค้นหา..."
              placeholderTextColor={theme.colors.textMuted}
              style={[styles.searchInput, { color: theme.colors.text }]}
              value={searchText}
              onChangeText={setSearchText}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, { backgroundColor: theme.colors.fieldBg, borderColor: theme.colors.panelBorder }]}
            onPress={() => setFilterVisible(true)}
          >
            <Ionicons name="filter-outline" size={18} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        {/* List */}
        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator color={theme.colors.brandBlue} />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(it) => it.id}
            renderItem={Row}
            contentContainerStyle={{ paddingBottom: 100, paddingTop: 6 }}
            ListEmptyComponent={
              <Text
                style={{
                  textAlign: "center",
                  color: theme.colors.textMuted,
                  marginTop: 24,
                }}
              >
                ไม่มีรายการ
              </Text>
            }
          />
        )}
      </WhitePanel>

      {/* Filter modal */}
      <Modal
        visible={filterVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterVisible(false)}
      >
        <View style={styles.modalMask}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.panelBg }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>ตัวกรอง</Text>

            <View style={styles.switchRow}>
              <Text style={{ color: theme.colors.text, flex: 1 }}>แสดงรายรับ</Text>
              <Switch value={filterIncome} onValueChange={setFilterIncome} />
            </View>
            <View style={styles.switchRow}>
              <Text style={{ color: theme.colors.text, flex: 1 }}>แสดงรายจ่าย</Text>
              <Switch value={filterExpense} onValueChange={setFilterExpense} />
            </View>

            <View style={{ height: 8 }} />
            <TouchableOpacity
              style={[styles.modalClose, { backgroundColor: theme.colors.brandBlue, borderColor: theme.colors.panelBorder }]}
              onPress={() => setFilterVisible(false)}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>ตกลง</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Delete confirm modal */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.modalMask}>
          <View style={[styles.modalCard, { backgroundColor: theme.colors.panelBg }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>ยืนยันการลบ</Text>
            <Text style={{ color: theme.colors.text, marginBottom: 12 }}>
              คุณต้องการลบ "{deleteTarget?.title || "รายการ"}" ใช่หรือไม่?
            </Text>

            <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
              <TouchableOpacity
                style={[styles.modalClose, { backgroundColor: theme.colors.fieldBg, borderColor: theme.colors.panelBorder, flex: 1 }]}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={{ color: theme.colors.text }}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalClose, { backgroundColor: "#b00020", flex: 1 }]}
                onPress={() => deleteRecord(deleteTarget.id)}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>ลบ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  tabRow: { flexDirection: "row", gap: 0, marginBottom: 10 },
  tabBtn: {
    flex: 1,
    height: 36,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  monthBox: {
    height: 75,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  monthArrow: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  monthText: { fontSize: 18, fontWeight: "700" },
  searchRow: { flexDirection: "row", gap: 10, alignItems: "center", marginBottom: 6 },
  searchWrap: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  searchInput: { flex: 1, paddingVertical: 6 },
  filterBtn: {
    width: 48,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  row: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowTitle: { fontSize: 15, fontWeight: "600" },
  rowSub: { fontSize: 12, marginTop: 2 },
  rowAmount: { fontSize: 15, fontWeight: "700", marginRight: 6 },
  iconBtn: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
  addWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 12,
    alignItems: "center",
  },
  addBtn: {
    minWidth: 260,
    paddingHorizontal: 22,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  addText: { fontWeight: "700" },
  modalMask: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCard: { width: "86%", borderRadius: 14, padding: 14 },
  modalTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8 },
  switchRow: { flexDirection: "row", alignItems: "center", marginVertical: 6 },
  modalClose: {
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
});
