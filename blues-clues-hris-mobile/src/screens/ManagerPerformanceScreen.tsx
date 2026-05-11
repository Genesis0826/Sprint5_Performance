import React, { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Pressable,
  useWindowDimensions,
  Modal,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { Header } from "../components/Header";
import { GradientHero } from "../components/GradientHero";
import { Colors } from "../constants/colors";
import { UserSession } from "../services/auth";

type TeamStatus = "On Track" | "Exceeding" | "At Risk" | "PIP" | "Pending Review";
type BSCCategory = "FINANCIAL" | "CUSTOMER" | "INTERNAL" | "LEARNING";
type Priority = "High" | "Medium" | "Low";

interface DirectReport {
  id: string;
  name: string;
  role: string;
  stage: string;
  goals: number;
  achieved: number;
  rating: string;
  status: TeamStatus;
  avatar: string;
}

const MOCK_TEAM: DirectReport[] = [
  { id: "1", name: "Andrei Montaniel", role: "Senior Developer", stage: "Mid-Year Review", goals: 5, achieved: 2, rating: "4.0", status: "On Track", avatar: "AM" },
  { id: "2", name: "Karl Siquian", role: "Scrum BA", stage: "Mid-Year Review", goals: 4, achieved: 3, rating: "4.5", status: "Exceeding", avatar: "KS" },
  { id: "3", name: "Yuan Kelvin", role: "DB Architect", stage: "Mid-Year Review", goals: 5, achieved: 2, rating: "4.2", status: "On Track", avatar: "YK" },
  { id: "4", name: "Rica Gomez", role: "QA Engineer", stage: "Mid-Year Review", goals: 4, achieved: 1, rating: "3.0", status: "At Risk", avatar: "RG" },
  { id: "5", name: "James Cruz", role: "Frontend Dev", stage: "PIP Active", goals: 3, achieved: 1, rating: "2.4", status: "PIP", avatar: "JC" },
  { id: "6", name: "Liza Tan", role: "Product Designer", stage: "Mid-Year Review", goals: 4, achieved: 2, rating: "4.3", status: "On Track", avatar: "LT" },
];

export const ManagerPerformanceScreen = ({ route, navigation }: any) => {
  const session: UserSession = route.params.session;
  const { width, height } = useWindowDimensions();
  const isMobile = width < 900;
  
  // View state
  const [filter, setFilter] = useState<string>("All");
  
  // Modal state
  const [showGoalModal, setShowGoalModal] = useState(false);
  
  // Form state
  const [selectedEmp, setSelectedEmp] = useState<string>(MOCK_TEAM[0].id);
  const [goalForm, setGoalForm] = useState({
    title: "",
    category: "FINANCIAL" as BSCCategory,
    kpi: "",
    target: "",
    deadline: "",
    priority: "Medium" as Priority,
  });

  const filteredTeam = MOCK_TEAM.filter(member => {
    if (filter === "All") return true;
    if (filter === "On Track") return member.status === "On Track";
    if (filter === "At Risk") return member.status === "At Risk";
    if (filter === "In PIP") return member.status === "PIP";
    if (filter === "Pending") return member.status === "Pending Review";
    return true;
  });

  const goToReview = (member: DirectReport) => {
    navigation.navigate("ManagerPerformanceReview", { session, employee: member });
  };

  const handleSetGoal = () => {
    // In a real app, this would be a POST request
    console.log("Setting Goal:", { employee: selectedEmp, ...goalForm });
    setShowGoalModal(false);
    // Reset form
    setGoalForm({ title: "", category: "FINANCIAL", kpi: "", target: "", deadline: "", priority: "Medium" });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.rootRow}>
        {!isMobile && (
          <Sidebar
            role="manager"
            userName={session.name}
            email={session.email}
            activeScreen="Performance"
            navigation={navigation}
          />
        )}

        <View style={styles.mainCol}>
          {isMobile ? (
            <MobileRoleMenu
              role="manager"
              userName={session.name}
              email={session.email}
              activeScreen="Performance"
              navigation={navigation}
            />
          ) : (
            <Header role="manager" userName={session.name} />
          )}

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* 1. Header / Hero */}
            <GradientHero style={styles.hero}>
              <View style={styles.heroLayout}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroEyebrow}>TEAM PERFORMANCE DASHBOARD</Text>
                  <Text style={styles.heroTitle}>Engineering Team — 6 Direct Reports</Text>
                  <Text style={styles.heroSub}>
                    4 on track for year-end. 1 at risk and flagged for coaching. 1 active PIP that needs your weekly check-in.
                  </Text>
                </View>
                <View style={styles.teamAvgCard}>
                  <Text style={styles.avgLabel}>TEAM AVG RATING</Text>
                  <Text style={styles.avgValue}>3.9</Text>
                  <Text style={styles.avgSub}>Mid-Year Checkpoint</Text>
                </View>
              </View>
            </GradientHero>

            {/* 2. Metric Row */}
            <View style={styles.metricsRow}>
              <MetricBox label="DIRECT REPORTS" value="6" sub="all assigned goals" icon="users" accent={Colors.primary} />
              <MetricBox label="ON TRACK" value="4" sub="67% of team" icon="check-circle" accent={Colors.success} />
              <MetricBox label="AT RISK" value="1" sub="coaching needed" icon="alert-triangle" accent={Colors.warning} />
              <MetricBox label="ACTIVE PIPS" value="1" sub="1 of 2 used" icon="clock" accent={Colors.danger} />
            </View>

            {/* 3. Team Overview */}
            <View style={styles.card}>
              <View style={styles.cardHead}>
                <View>
                  <Text style={styles.cardTitle}>Team Overview</Text>
                  <Text style={styles.cardSub}>Click a row to review or add comments</Text>
                </View>
                <View style={styles.headActions}>
                  <Pressable style={styles.setGoalBtn} onPress={() => setShowGoalModal(true)}>
                    <Ionicons name="add" size={14} color="#FFF" />
                    <Text style={styles.setGoalText}>Set New Goal</Text>
                  </Pressable>
                </View>
              </View>

              {/* Filters */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                {["All", "On Track", "At Risk", "In PIP", "Pending"].map((f) => (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    style={[styles.filterChip, filter === f && styles.filterChipActive]}
                  >
                    <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              {/* Team Members List */}
              <View style={styles.memberList}>
                {filteredTeam.map((member) => (
                  <Pressable key={member.id} style={styles.memberRow} onPress={() => goToReview(member)}>
                    <View style={styles.memberMain}>
                      <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{member.avatar}</Text>
                      </View>
                      <View style={styles.memberInfo}>
                        <Text style={styles.memberName}>{member.name}</Text>
                        <Text style={styles.memberRole}>{member.role}</Text>
                      </View>
                    </View>

                    <View style={styles.memberMeta}>
                      <View style={styles.metaStat}>
                        <Text style={styles.metaLabel}>STAGE</Text>
                        <Text style={styles.metaValue}>{member.stage}</Text>
                      </View>
                      <View style={styles.metaStat}>
                        <Text style={styles.metaLabel}>GOALS</Text>
                        <Text style={styles.goalsText}>
                          {member.goals} goals <Text style={styles.achievedText}>({member.achieved} achieved)</Text>
                        </Text>
                      </View>
                      <View style={styles.metaStat}>
                        <Text style={styles.metaLabel}>RATING</Text>
                        <Text style={styles.ratingText}>{member.rating} <Text style={styles.ratingMax}>/ 5</Text></Text>
                      </View>
                      <View style={styles.statusBadgeWrap}>
                        <StatusBadge status={member.status} />
                      </View>
                      <Pressable style={styles.reviewBtn} onPress={() => goToReview(member)}>
                        <Text style={styles.reviewBtnText}>{member.status === "PIP" ? "Check-in" : "Review"}</Text>
                      </Pressable>
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>

        {/* --- SET NEW GOAL MODAL --- */}
        <Modal visible={showGoalModal} transparent animationType="slide" onRequestClose={() => setShowGoalModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { maxHeight: height * 0.85 }]}>
              <View style={styles.sheetHeader}>
                <View>
                  <Text style={styles.sheetTitle}>Set New Goal</Text>
                  <Text style={styles.sheetSub}>Assign a performance objective to a direct report</Text>
                </View>
                <Pressable onPress={() => setShowGoalModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>

              <ScrollView style={styles.sheetBody} showsVerticalScrollIndicator={false}>
                 {/* 1. Employee Selector */}
                 <Text style={styles.inputLabel}>SELECT EMPLOYEE</Text>
                 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.empScroll}>
                    {MOCK_TEAM.map(emp => (
                       <Pressable 
                          key={emp.id} 
                          style={[styles.empCard, selectedEmp === emp.id && styles.empCardActive]}
                          onPress={() => setSelectedEmp(emp.id)}
                       >
                          <View style={[styles.empAvatar, selectedEmp === emp.id && { backgroundColor: Colors.primary }]}>
                             <Text style={styles.empAvatarText}>{emp.avatar}</Text>
                          </View>
                          <Text style={[styles.empName, selectedEmp === emp.id && styles.empNameActive]} numberOfLines={1}>
                             {emp.name.split(" ")[0]}
                          </Text>
                       </Pressable>
                    ))}
                 </ScrollView>

                 {/* 2. Goal Details */}
                 <Text style={styles.inputLabel}>GOAL TITLE</Text>
                 <TextInput 
                    style={styles.input} 
                    placeholder="e.g. Optimize Database Performance" 
                    value={goalForm.title}
                    onChangeText={t => setGoalForm({...goalForm, title: t})}
                 />

                 <Text style={styles.inputLabel}>BSC CATEGORY</Text>
                 <View style={styles.chipRow}>
                    {(["FINANCIAL", "CUSTOMER", "INTERNAL", "LEARNING"] as BSCCategory[]).map(cat => (
                       <Pressable 
                          key={cat} 
                          style={[styles.chip, goalForm.category === cat && styles.chipActive]}
                          onPress={() => setGoalForm({...goalForm, category: cat})}
                       >
                          <Text style={[styles.chipText, goalForm.category === cat && styles.chipTextActive]}>{cat}</Text>
                       </Pressable>
                    ))}
                 </View>

                 <Text style={styles.inputLabel}>KPI DESCRIPTION</Text>
                 <TextInput 
                    multiline 
                    style={styles.textArea} 
                    placeholder="Describe how the success will be measured..." 
                    value={goalForm.kpi}
                    onChangeText={t => setGoalForm({...goalForm, kpi: t})}
                 />

                 <View style={styles.formGrid}>
                    <View style={{flex: 1, marginRight: 10}}>
                       <Text style={styles.inputLabel}>TARGET VALUE</Text>
                       <TextInput 
                          style={styles.input} 
                          placeholder="e.g. 20% improvement" 
                          value={goalForm.target}
                          onChangeText={t => setGoalForm({...goalForm, target: t})}
                       />
                    </View>
                    <View style={{flex: 1}}>
                       <Text style={styles.inputLabel}>DEADLINE</Text>
                       <TextInput 
                          style={styles.input} 
                          placeholder="YYYY-MM-DD" 
                          value={goalForm.deadline}
                          onChangeText={t => setGoalForm({...goalForm, deadline: t})}
                       />
                    </View>
                 </View>

                 <Text style={styles.inputLabel}>PRIORITY</Text>
                 <View style={styles.chipRow}>
                    {(["High", "Medium", "Low"] as Priority[]).map(p => (
                       <Pressable 
                          key={p} 
                          style={[
                             styles.priorityChip, 
                             goalForm.priority === p && { backgroundColor: getPriorityColor(p), borderColor: getPriorityColor(p) }
                          ]}
                          onPress={() => setGoalForm({...goalForm, priority: p})}
                       >
                          <Text style={[styles.priorityText, goalForm.priority === p && { color: "#FFF" }]}>{p}</Text>
                       </Pressable>
                    ))}
                 </View>

                 <Pressable style={styles.submitBtn} onPress={handleSetGoal}>
                    <Text style={styles.submitBtnText}>Create & Assign Goal</Text>
                 </Pressable>
                 
                 <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </View>
        </Modal>

      </View>
    </SafeAreaView>
  );
};

const getPriorityColor = (p: Priority) => {
   if (p === "High") return Colors.danger;
   if (p === "Medium") return Colors.warning;
   return Colors.primary;
}

function MetricBox({ label, value, sub, icon, accent }: any) {
  return (
    <View style={styles.metricBox}>
      <View style={[styles.metricIconCircle, { backgroundColor: accent + "10" }]}>
        <Feather name={icon} size={16} color={accent} />
      </View>
      <View style={{ marginTop: 8, alignItems: "center" }}>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricSub}>{sub}</Text>
      </View>
    </View>
  );
}

function StatusBadge({ status }: { status: TeamStatus }) {
  let color = Colors.primary;
  let bg = Colors.primaryLight;
  let border = Colors.primaryBorder;

  if (status === "Exceeding") { color = Colors.success; bg = Colors.successLight; border = "#bbf7d0"; }
  if (status === "At Risk") { color = Colors.warning; bg = Colors.warningLight; border = Colors.warningBorder; }
  if (status === "PIP") { color = Colors.danger; bg = Colors.dangerLight; border = "#fecaca"; }

  return (
    <View style={[styles.statusBadge, { backgroundColor: bg, borderColor: border }]}>
      <View style={[styles.statusDot, { backgroundColor: color }]} />
      <Text style={[styles.statusBadgeText, { color }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  rootRow: { flex: 1, flexDirection: "row" },
  mainCol: { flex: 1 },
  content: { padding: 12, gap: 12, paddingBottom: 30 },
  hero: { borderRadius: 20, padding: 20 },
  heroLayout: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroLeft: { flex: 1, paddingRight: 15 },
  heroEyebrow: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: "#FFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 11, lineHeight: 16, marginTop: 6 },
  teamAvgCard: { backgroundColor: "rgba(255,255,255,0.12)", padding: 12, borderRadius: 16, alignItems: "center", minWidth: 100 },
  avgLabel: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "800" },
  avgValue: { color: "#FFF", fontSize: 24, fontWeight: "800", marginVertical: 2 },
  avgSub: { color: "rgba(255,255,255,0.8)", fontSize: 9, fontWeight: "600" },

  metricsRow: { flexDirection: "row", gap: 10 },
  metricBox: { flex: 1, backgroundColor: Colors.bgCard, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border, alignItems: "center" },
  metricIconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  metricLabel: { color: Colors.textMuted, fontSize: 9, fontWeight: "700", textAlign: "center" },
  metricValue: { color: Colors.textPrimary, fontSize: 20, fontWeight: "800", marginTop: 1, textAlign: "center" },
  metricSub: { color: "#94A3B8", fontSize: 9, marginTop: 1, textAlign: "center" },

  card: { backgroundColor: Colors.bgCard, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 15 },
  cardTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  cardSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  headActions: { flexDirection: "row", gap: 8 },
  filterBtn: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.bgSubtle, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  filterBtnText: { color: Colors.textSecondary, fontSize: 10, fontWeight: "700" },
  setGoalBtn: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, gap: 4 },
  setGoalText: { color: "#FFF", fontSize: 10, fontWeight: "700" },

  filterRow: { gap: 8, marginBottom: 15 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.bgMuted },
  filterChipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primaryBorder },
  filterText: { color: Colors.textMuted, fontSize: 11, fontWeight: "700" },
  filterTextActive: { color: Colors.primary, fontWeight: "800" },

  memberList: { gap: 12 },
  memberRow: { padding: 14, borderRadius: 16, borderWidth: 1, borderColor: Colors.border, backgroundColor: "#FFF" },
  memberMain: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#FFF", fontSize: 14, fontWeight: "800" },
  memberInfo: { flex: 1 },
  memberName: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  memberRole: { color: Colors.textMuted, fontSize: 12, fontWeight: "600" },

  memberMeta: { flexDirection: "row", flexWrap: "wrap", gap: 15, borderTopWidth: 1, borderTopColor: Colors.bgSubtle, paddingTop: 12, alignItems: "center" },
  metaStat: { flex: 1, minWidth: 80 },
  metaLabel: { color: Colors.textPlaceholder, fontSize: 8, fontWeight: "800", marginBottom: 4 },
  metaValue: { color: Colors.textPrimary, fontSize: 11, fontWeight: "700" },
  goalsText: { color: Colors.textPrimary, fontSize: 11, fontWeight: "700" },
  achievedText: { color: Colors.success, fontSize: 10, fontWeight: "600" },
  ratingText: { color: Colors.textPrimary, fontSize: 11, fontWeight: "800" },
  ratingMax: { color: Colors.textMuted, fontSize: 9 },
  statusBadgeWrap: { minWidth: 90 },
  statusBadge: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusBadgeText: { fontSize: 10, fontWeight: "800" },
  reviewBtn: { backgroundColor: Colors.bgSubtle, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  reviewBtnText: { color: Colors.textSecondary, fontSize: 11, fontWeight: "800" },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  sheetSub: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  sheetBody: { },
  closeBtn: { padding: 4 },

  inputLabel: { fontSize: 10, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 8, letterSpacing: 0.5, marginTop: 15 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, fontSize: 14, color: Colors.textPrimary },
  textArea: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, fontSize: 14, color: Colors.textPrimary, height: 80, textAlignVertical: 'top' },
  formGrid: { flexDirection: 'row', gap: 10 },

  empScroll: { gap: 12, paddingVertical: 4 },
  empCard: { width: 70, alignItems: 'center', gap: 6 },
  empCardActive: { },
  empAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.bgApp, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: Colors.border },
  empAvatarActive: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  empAvatarText: { fontSize: 12, fontWeight: '800', color: Colors.textPlaceholder },
  empName: { fontSize: 10, fontWeight: '700', color: Colors.textMuted },
  empNameActive: { color: Colors.primary, fontWeight: '800' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.bgApp, borderWidth: 1, borderColor: Colors.border },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary },
  chipTextActive: { color: '#FFF' },

  priorityChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.bgApp, borderWidth: 1, borderColor: Colors.border },
  priorityText: { fontSize: 11, fontWeight: '800', color: Colors.textSecondary },

  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 30 },
  submitBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
