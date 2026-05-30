// src/screens/IncomeExpenseForm.js
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";

import { ScreenBackground, WhitePanel } from "../components/ScreenBackground";
import { useAppTheme } from "../theme/ThemeProvider";
import { auth } from "../lib/firebase";
import { addRecord, updateRecord, toOccurredAt } from "../services/transactionService";

const TYPE_OPTIONS = [
  { key: "income", label: "รายรับ", icon: "trending-up" },
  { key: "expense", label: "รายจ่าย", icon: "trending-down" },
];

const CATEGORIES = {
  income: ["เงินเดือน", "ค่าจ้าง", "การลงทุน", "อื่นๆ"],
  expense: ["อาหาร", "เดินทาง", "บันเทิง", "ช้อปปิ้ง", "จ่ายบิล", "ออม ลงทุน", "อื่นๆ"],
};

export default function IncomeExpenseForm({ navigation, route }) {
  const { theme } = useAppTheme();

  const editing = !!route?.params?.recordId;
  const initial = route?.params?.record || null;

  const [amount, setAmount]     = useState(initial?.amount ? String(initial.amount) : "");
  const [type, setType]         = useState(initial?.type || "income");
  const [category, setCategory] = useState(initial?.category || "");
  const [remark, setRemark]     = useState(initial?.remark || "");
  const [date, setDate]         = useState(initial?.occurredAt ? initial.occurredAt.toDate() : new Date());
  const [time, setTime]         = useState(initial?.occurredAt ? initial.occurredAt.toDate() : new Date());

  const [catModalVisible, setCatModalVisible]   = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);

  const categoriesForType = useMemo(
    () => (type === "income" ? CATEGORIES.income : CATEGORIES.expense),
    [type]
  );

  const fmtDate = (d) =>
    d.toLocaleDateString("th-TH", { year: "numeric", month: "2-digit", day: "2-digit" });
  const fmtTime = (d) =>
    d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit", hour12: false });

  async function onSave() {
    const uid = auth.currentUser?.uid;
    if (!uid) return Alert.alert("กรุณาเข้าสู่ระบบใหม่");

    if (!amount || Number.isNaN(Number(amount)) || Number(amount) <= 0)
      return Alert.alert("จำนวนเงินไม่ถูกต้อง", "กรุณากรอกจำนวนเงินมากกว่า 0");

    if (!category) return Alert.alert("กรุณาเลือกหมวดหมู่");

    const payload = {
      amount: Number(amount),
      type,
      category,
      remark,
      occurredAt: toOccurredAt(date, time),
    };

    try {
      if (editing) {
        await updateRecord(uid, route.params.recordId, payload);
      } else {
        await addRecord(uid, payload);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert("บันทึกไม่สำเร็จ", e.message);
    }
  }

  function onCancel() {
    navigation.goBack();
  }

  const isIncome = type === "income";

  return (
    <ScreenBackground>
      <WhitePanel style={{ flex: 1, padding: 0 }}>
        {/* ===== Header ===== */}
        <View style={[styles.header, { borderBottomColor: theme.colors.panelBorder }]}>
          <TouchableOpacity
            onPress={onCancel}
            style={styles.backBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MaterialIcons name="arrow-back" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
            {editing ? "แก้ไขรายรับ-รายจ่าย" : "เพิ่มรายรับ-รายจ่าย"}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* ===== Type Segmented ===== */}
            <Text style={[styles.label, { color: theme.colors.text }]}>ประเภทรายการ</Text>
            <View
              style={[
                styles.segment,
                { backgroundColor: theme.colors.fieldBg, borderColor: theme.colors.panelBorder },
              ]}
            >
              {TYPE_OPTIONS.map((opt) => {
                const active = opt.key === type;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.segmentItem,
                      active && {
                        backgroundColor: theme.colors.buttonBg,
                        shadowColor: "#000",
                        shadowOpacity: 0.08,
                        shadowRadius: 6,
                        shadowOffset: { width: 0, height: 3 },
                        elevation: 2,
                      },
                    ]}
                    onPress={() => {
                      setType(opt.key);
                      setCategory("");
                    }}
                    activeOpacity={0.9}
                  >
                    <MaterialIcons
                      name={opt.icon}
                      size={18}
                      color={active ? theme.colors.buttonText : theme.colors.text}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={{
                        fontWeight: "700",
                        color: active ? theme.colors.buttonText : theme.colors.text,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ===== Amount (เด่น) ===== */}
            <Text style={[styles.label, { color: theme.colors.text, marginTop: 14 }]}>
              จำนวนเงิน
            </Text>
            <View
              style={[
                styles.amountWrap,
                {
                  backgroundColor: theme.colors.fieldBg,
                  borderColor: theme.colors.panelBorder,
                },
              ]}
            >
              {/* <MaterialIcons
                name="paid"
                size={20}
                color={isIncome ? theme.colors.success : theme.colors.danger}
                style={{ marginRight: 8 }}
              /> */}
              <Text style={[styles.baht, { color: theme.colors.text }]}>฿</Text>
              <TextInput
                keyboardType="numeric"
                placeholder="0.00"
                placeholderTextColor={theme.colors.textMuted}
                style={[styles.amountInput, { color: theme.colors.text }]}
                value={amount}
                onChangeText={setAmount}
              />
            </View>

            {/* ===== Category chips ===== */}
            <Text style={[styles.label, { color: theme.colors.text }]}>หมวดหมู่</Text>
            <View style={styles.chipsRow}>
              {categoriesForType.map((c) => {
                const active = c === category;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[
                      styles.chip,
                      {
                        borderColor: active ? theme.colors.buttonBg : theme.colors.panelBorder,
                        backgroundColor: active ? theme.colors.buttonBg : theme.colors.panelBg,
                      },
                    ]}
                    activeOpacity={0.9}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        color: active ? theme.colors.buttonText : theme.colors.text,
                      }}
                    >
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              {/* more chip opens modal */}
              <TouchableOpacity
                onPress={() => setCatModalVisible(true)}
                style={[
                  styles.chip,
                  {
                    borderColor: theme.colors.panelBorder,
                    backgroundColor: theme.colors.panelBg,
                    flexDirection: "row",
                    alignItems: "center",
                  },
                ]}
                activeOpacity={0.9}
              >
                <MaterialIcons
                  name="more-horiz"
                  size={18}
                  color={theme.colors.text}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: theme.colors.text,
                  }}
                >
                  อื่นๆ
                </Text>
              </TouchableOpacity>
            </View>

            {/* ===== Date & Time ===== */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: theme.colors.text }]}>วันที่</Text>
                <TouchableOpacity
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.fieldBg,
                      borderColor: theme.colors.panelBorder,
                    },
                  ]}
                  onPress={() => setShowDate(true)}
                  activeOpacity={0.9}
                >
                  <MaterialIcons
                    name="date-range"
                    size={18}
                    color={theme.colors.textMuted}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={{ color: theme.colors.text }}>{fmtDate(date)}</Text>
                </TouchableOpacity>
                {showDate && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={(_, d) => {
                      setShowDate(false);
                      if (d) {
                        const nd = new Date(date);
                        nd.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
                        setDate(nd);
                      }
                    }}
                  />
                )}
              </View>

              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.label, { color: theme.colors.text }]}>เวลา</Text>
                <TouchableOpacity
                  style={[
                    styles.input,
                    {
                      backgroundColor: theme.colors.fieldBg,
                      borderColor: theme.colors.panelBorder,
                    },
                  ]}
                  onPress={() => setShowTime(true)}
                  activeOpacity={0.9}
                >
                  <MaterialIcons
                    name="schedule"
                    size={18}
                    color={theme.colors.textMuted}
                    style={{ marginRight: 8 }}
                  />
                  <Text style={{ color: theme.colors.text }}>{fmtTime(time)}</Text>
                </TouchableOpacity>
                {showTime && (
                  <DateTimePicker
                    value={time}
                    mode="time"
                    is24Hour
                    display="default"
                    onChange={(_, t) => {
                      setShowTime(false);
                      if (t) {
                        const nt = new Date(time);
                        nt.setHours(t.getHours(), t.getMinutes(), 0, 0);
                        setTime(nt);
                      }
                    }}
                  />
                )}
              </View>
            </View>

            {/* ===== Remark ===== */}
            <Text style={[styles.label, { color: theme.colors.text }]}>หมายเหตุ</Text>
            <TextInput
              placeholder="ใส่รายละเอียดเพิ่มเติม (ไม่บังคับ)"
              placeholderTextColor={theme.colors.textMuted}
              style={[
                styles.remark,
                {
                  backgroundColor: theme.colors.fieldBg,
                  color: theme.colors.text,
                  borderColor: theme.colors.panelBorder,
                },
              ]}
              value={remark}
              onChangeText={setRemark}
              multiline
            />

            {/* ===== Buttons ===== */}
            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={[
                  styles.btn,
                  {
                    backgroundColor: theme.colors.panelBg,
                    borderColor: theme.colors.panelBorder,
                  },
                ]}
                onPress={onCancel}
                activeOpacity={0.95}
              >
                <Text style={[styles.btnText, { color: theme.colors.text }]}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: theme.colors.buttonBg, borderColor: "transparent" }]}
                onPress={onSave}
                activeOpacity={0.95}
              >
                <Text style={[styles.btnText, { color: theme.colors.buttonText }]}>
                  {editing ? "อัปเดต" : "บันทึก"}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* ===== Category Modal (อื่นๆ) ===== */}
        <Modal
          visible={catModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setCatModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.colors.panelBg }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>เลือกหมวดหมู่</Text>
              <FlatList

                data={[...categoriesForType]}

                keyExtractor={(item, i) => item + String(i)}
                ItemSeparatorComponent={() => (
                  <View style={{ height: 1, backgroundColor: theme.colors.panelBorder, opacity: 0.6 }} />
                )}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => {
                      setCategory(item);
                      setCatModalVisible(false);
                    }}
                    activeOpacity={0.9}
                  >
                    <Text style={{ color: theme.colors.text, fontSize: 15, fontWeight: "600" }}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </Modal>
      </WhitePanel>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: { padding: 6 },
  headerTitle: { fontSize: 16, fontWeight: "800", textAlign: "center", flex: 1 },

  label: { fontSize: 13, marginBottom: 8, marginTop: 10, fontWeight: "700", opacity: 0.9 },

  /* segmented */
  segment: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    marginBottom: 6,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  /* amount */
  amountWrap: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 12 : 8,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  baht: { fontWeight: "900", fontSize: 18, marginRight: 6, marginTop: 1 },
  amountInput: { flex: 1, fontSize: 22, fontWeight: "800" },

  /* chips */
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 6 },
  chip: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
  },

  /* inputs */
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 9,
    marginBottom: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  remark: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 80,
    textAlignVertical: "top",
  },
  row: { flexDirection: "row", alignItems: "center", marginTop: 6 },

  /* buttons */
  buttonsRow: {
    flexDirection: "row",
    marginTop: 18,
    justifyContent: "space-between",
  },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 6,
    borderWidth: 1,
  },
  btnText: { fontWeight: "800" },

  /* modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  modalContent: {
    padding: 16,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    maxHeight: "70%",
  },
  modalTitle: { fontSize: 16, fontWeight: "800", marginBottom: 8 },
  modalItem: { paddingVertical: 12 },
});
