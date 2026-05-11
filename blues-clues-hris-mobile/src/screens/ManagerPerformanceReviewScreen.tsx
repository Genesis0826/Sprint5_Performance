import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Colors } from "../constants/colors";

export const ManagerPerformanceReviewScreen = ({ route, navigation }: any) => {
  const { session, employee } = route.params;

  // Form State
  const [goals, setGoals] = useState([
    { id: "1", title: "Reduce operational cost by 15%", category: "FINANCIAL", completed: true, desc: "Saved P15.2M — exceeded P15M target" },
    { id: "2", title: "Achieve 8 client SLAs by Q4", category: "CUSTOMER", completed: true, desc: "All 8 SLAs met, 99.8% uptime" },
    { id: "3", title: "Automate 3 quarterly reports", category: "INTERNAL", completed: true, desc: "All 3 dashboards shipped to production" },
    { id: "4", title: "Complete AWS Solutions Architect cert", category: "LEARNING", completed: false, desc: "Not completed — carry over to next cycle" },
  ]);

  const [rating, setRating] = useState(4);
  const [comments, setComments] = useState("Andrei demonstrated strong execution this cycle. Exceeded financial targets and delivered all client SLAs. Recommend continuing the AWS certification into next cycle as a rollover goal.");
  
  const [recommendations, setRecommendations] = useState({
    promotion: true,
    bonus: true,
    merit: false,
  });

  const toggleGoal = (id: string) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));
  };

  const toggleRec = (key: keyof typeof recommendations) => {
    setRecommendations(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
        </Pressable>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Review: {employee.name}</Text>
          <Text style={styles.headerSub}>{employee.role}</Text>
        </View>
        <Pressable style={styles.saveDraftBtn}>
          <Text style={styles.saveDraftText}>Save Draft</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          {/* 1. Evaluation Section */}
          <View style={styles.card}>
            <View style={styles.sectionHead}>
              <View>
                <Text style={styles.sectionTitle}>Year-End Review — {employee.name.split(" ")[0]}</Text>
                <Text style={styles.sectionSub}>Checklist-style evaluation per goal</Text>
              </View>
              <View style={styles.draftBadge}>
                <Text style={styles.draftText}>Draft</Text>
              </View>
            </View>

            <View style={styles.goalList}>
              {goals.map((goal) => (
                <Pressable key={goal.id} style={styles.goalItem} onPress={() => toggleGoal(goal.id)}>
                  <View style={[styles.checkbox, goal.completed && styles.checkboxChecked]}>
                    {goal.completed && <Ionicons name="checkmark" size={14} color="#FFF" />}
                  </View>
                  <View style={styles.goalInfo}>
                    <View style={styles.goalTop}>
                      <Text style={[styles.goalTitle, goal.completed && styles.goalTitleDone]}>{goal.title}</Text>
                      <View style={styles.catBadge}>
                        <Text style={styles.catText}>{goal.category}</Text>
                      </View>
                    </View>
                    <Text style={styles.goalDesc}>{goal.desc}</Text>
                  </View>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, { marginTop: 20 }]}>OVERALL RATING</Text>
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((val) => {
                const labels = ["Below Exp.", "Below Exp.", "Meets Exp.", "Above Avg.", "Excellent"];
                const active = rating === val;
                return (
                  <Pressable key={val} style={styles.ratingNode} onPress={() => setRating(val)}>
                    <View style={[styles.ratingCircle, active && styles.ratingCircleActive]}>
                      <Text style={[styles.ratingNum, active && styles.ratingNumActive]}>{val}</Text>
                    </View>
                    <Text style={[styles.ratingNodeLabel, active && styles.ratingNodeLabelActive]}>{labels[val - 1]}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { marginTop: 20 }]}>MANAGER COMMENTS</Text>
            <TextInput
              multiline
              style={styles.commentInput}
              value={comments}
              onChangeText={setComments}
              placeholder="Enter your feedback here..."
            />

            <Pressable style={styles.submitBtn}>
              <Ionicons name="checkmark-done" size={18} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.submitBtnText}>Submit for HR Approval</Text>
            </Pressable>
          </View>

          {/* 2. New Goal Form */}
          <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={styles.sectionTitle}>New Goal — {employee.name.split(" ")[0]}</Text>
            <Text style={styles.sectionSub}>Goal Setting Form</Text>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>GOAL TITLE</Text>
              <TextInput style={styles.input} placeholder="e.g. Migrate HR microservices" />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>BSC CATEGORY</Text>
                <View style={styles.pickerFake}>
                  <Text style={styles.pickerText}>Internal Processes</Text>
                  <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
                </View>
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>DEADLINE</Text>
                <View style={styles.pickerFake}>
                  <Text style={styles.pickerText}>09/30/2026</Text>
                  <Feather name="calendar" size={14} color={Colors.textMuted} />
                </View>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.inputLabel}>KPI DESCRIPTION</Text>
              <TextInput multiline style={[styles.input, { height: 80 }]} placeholder="Describe success metrics..." />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>TARGET VALUE</Text>
                <TextInput style={styles.input} placeholder="e.g. 3 instances" />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>PRIORITY</Text>
                <View style={styles.pickerFake}>
                  <Text style={styles.pickerText}>High</Text>
                  <Ionicons name="chevron-down" size={14} color={Colors.textMuted} />
                </View>
              </View>
            </View>

            <Pressable style={styles.addGoalBtn}>
              <Text style={styles.addGoalText}>Submit → Pending HR Approval</Text>
            </Pressable>
          </View>

          {/* 3. Outcome Recommendations */}
          <View style={[styles.card, { marginTop: 12 }]}>
            <Text style={styles.sectionTitle}>Outcome Recommendation</Text>
            <Text style={styles.sectionSub}>Based on year-end rating of {rating}.0</Text>

            <View style={styles.recList}>
              <RecItem
                label="Recommend for Promotion"
                sub="Senior Dev → Lead Developer"
                active={recommendations.promotion}
                onToggle={() => toggleRec("promotion")}
              />
              <RecItem
                label="Recommend for Performance Bonus"
                sub="System computed: P85,000 (override if needed)"
                active={recommendations.bonus}
                onToggle={() => toggleRec("bonus")}
              />
              <RecItem
                label="Recommend for Merit Increase"
                sub="Suggested: 8% of base salary"
                active={recommendations.merit}
                onToggle={() => toggleRec("merit")}
              />
            </View>

            <Pressable style={[styles.submitBtn, { backgroundColor: Colors.primary }]}>
              <Text style={styles.submitBtnText}>Send to HR for Approval</Text>
            </Pressable>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

function RecItem({ label, sub, active, onToggle }: any) {
  return (
    <Pressable style={[styles.recItem, active && styles.recItemActive]} onPress={onToggle}>
      <View style={[styles.checkbox, active && styles.checkboxChecked]}>
        {active && <Ionicons name="checkmark" size={14} color="#FFF" />}
      </View>
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={styles.recLabel}>{label}</Text>
        <Text style={styles.recSub}>{sub}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  header: {
    height: 60, backgroundColor: "#FFF", flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitleWrap: { flex: 1, marginLeft: 8 },
  headerTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: "800" },
  headerSub: { color: Colors.textMuted, fontSize: 12 },
  saveDraftBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.bgSubtle },
  saveDraftText: { color: Colors.textSecondary, fontSize: 12, fontWeight: "700" },

  content: { padding: 12, paddingBottom: 40 },
  card: { backgroundColor: Colors.bgCard, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 },
  sectionTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  sectionSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  draftBadge: { backgroundColor: "#f3e8ff", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  draftText: { color: "#7e22ce", fontSize: 9, fontWeight: "800" },

  goalList: { gap: 12 },
  goalItem: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  checkbox: { width: 20, height: 20, borderRadius: 6, borderWidth: 2, borderColor: Colors.border, alignItems: "center", justifyContent: "center" },
  checkboxChecked: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  goalInfo: { flex: 1 },
  goalTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  goalTitle: { color: Colors.textPrimary, fontSize: 13, fontWeight: "800", flex: 1, paddingRight: 10 },
  goalTitleDone: { color: Colors.textPlaceholder, textDecorationLine: "line-through" },
  catBadge: { backgroundColor: Colors.bgSubtle, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  catText: { color: Colors.textMuted, fontSize: 8, fontWeight: "800" },
  goalDesc: { color: Colors.textMuted, fontSize: 11, marginTop: 4 },

  label: { fontSize: 10, fontWeight: "800", color: Colors.textPlaceholder, letterSpacing: 1, textTransform: "uppercase" },
  ratingRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 15 },
  ratingNode: { alignItems: "center", width: "18%" },
  ratingCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: Colors.border, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF" },
  ratingCircleActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  ratingNum: { fontSize: 14, fontWeight: "800", color: Colors.textMuted },
  ratingNumActive: { color: Colors.primary },
  ratingNodeLabel: { fontSize: 8, fontWeight: "700", textAlign: "center", marginTop: 8, color: Colors.textMuted },
  ratingNodeLabelActive: { color: Colors.primary },

  commentInput: { marginTop: 12, height: 100, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, padding: 12, color: Colors.textPrimary, fontSize: 13, textAlignVertical: "top", backgroundColor: "#FAFAFA" },
  submitBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: Colors.primary, padding: 14, borderRadius: 12, marginTop: 20 },
  submitBtnText: { color: "#FFF", fontSize: 13, fontWeight: "800" },

  formGroup: { marginBottom: 15 },
  inputLabel: { fontSize: 10, fontWeight: "800", color: Colors.textPlaceholder, marginBottom: 8 },
  input: { height: 44, borderRadius: 10, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, color: Colors.textPrimary, fontSize: 13, backgroundColor: "#FAFAFA" },
  formRow: { flexDirection: "row", gap: 12 },
  pickerFake: { height: 44, borderRadius: 10, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#FAFAFA" },
  pickerText: { fontSize: 13, color: Colors.textPrimary },
  addGoalBtn: { backgroundColor: Colors.primary, padding: 14, borderRadius: 12, alignItems: "center" },
  addGoalText: { color: "#FFF", fontSize: 13, fontWeight: "800" },

  recList: { gap: 10, marginTop: 15 },
  recItem: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 14, borderWidth: 1, borderColor: Colors.border, backgroundColor: "#FFF" },
  recItemActive: { borderColor: Colors.primaryBorder, backgroundColor: Colors.primaryLight },
  recLabel: { color: Colors.textPrimary, fontSize: 13, fontWeight: "800" },
  recSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
});
