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
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { Header } from "../components/Header";
import { GradientHero } from "../components/GradientHero";
import { Colors } from "../constants/colors";
import { UserSession } from "../services/auth";

type BSCCategory = "FINANCIAL" | "CUSTOMER" | "INTERNAL" | "LEARNING";

interface Goal {
  id: string;
  category: BSCCategory;
  title: string;
  desc: string;
  progress: number;
  status: string;
  statusColor: string;
  isPending?: boolean;
}

const INITIAL_GOALS: Goal[] = [
  { id: "1", category: "FINANCIAL", title: "Reduce operational cost by 15%", desc: "Baseline: P100M → Target: P85M by year-end", progress: 82, status: "In Progress", statusColor: Colors.primary },
  { id: "2", category: "CUSTOMER", title: "Achieve 8 client SLAs by Q4", desc: "Maintain 99.5% uptime across production clients", progress: 100, status: "Achieved", statusColor: Colors.success },
  { id: "3", category: "INTERNAL", title: "Automate 3 quarterly reports", desc: "Replace manual Excel reporting with Supabase dashboards", progress: 45, status: "In Progress", statusColor: Colors.primary },
  { id: "4", category: "LEARNING", title: "Complete AWS Solutions Architect cert", desc: "Self-paced learning + practice exams by Q3", progress: 30, status: "At Risk", statusColor: Colors.danger },
];

export const EmployeePerformanceScreen = ({ route, navigation }: any) => {
  const session: UserSession = route.params.session;
  const { width, height } = useWindowDimensions();
  const isMobile = width < 900;

  // Modals Visibility
  const [proposeModal, setProposeModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);

  // Goal Form State
  const [newGoal, setNewGoal] = useState({ title: '', category: 'FINANCIAL' as BSCCategory, kpi: '', target: '', deadline: '' });
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [pendingGoal, setPendingGoal] = useState<Goal | null>({
    id: "temp", category: "INTERNAL", title: "Lead onboarding for 5 new hires", desc: "Self-proposed goal — awaiting manager countersignature", progress: 5, status: "Pending Approval", statusColor: "#8b5cf6", isPending: true
  });

  // Review State
  const [hasAcknowledged, setHasAcknowledged] = useState(false);

  const handleProposeGoal = () => {
    if (!newGoal.title) return;
    const goalToAdd: Goal = {
      id: Math.random().toString(),
      category: newGoal.category,
      title: newGoal.title,
      desc: newGoal.kpi,
      progress: 0,
      status: "Pending Approval",
      statusColor: "#8b5cf6",
      isPending: true
    };
    setGoals([goalToAdd, ...goals]);
    setProposeModal(false);
    setNewGoal({ title: '', category: 'FINANCIAL', kpi: '', target: '', deadline: '' });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.rootRow}>
        {!isMobile && (
          <Sidebar
            role="employee"
            userName={session.name}
            email={session.email}
            activeScreen="Performance"
            navigation={navigation}
          />
        )}

        <View style={styles.mainCol}>
          {isMobile ? (
            <MobileRoleMenu
              role="employee"
              userName={session.name}
              email={session.email}
              activeScreen="Performance"
              navigation={navigation}
            />
          ) : (
            <Header role="employee" userName={session.name} />
          )}

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* 1. Hero Section */}
            <GradientHero style={styles.hero}>
              <View style={styles.heroLayout}>
                <View style={styles.heroTextContent}>
                  <Text style={styles.heroEyebrow}>MY PERFORMANCE — FY 2026</Text>
                  <Text style={styles.heroTitle}>Welcome back, {session.name.split(" ")[0]}</Text>
                  <Text style={styles.heroSub}>
                    You're at the mid-year checkpoint. Keep the momentum — you're tracking above target on 3 of your 5 annual goals.
                  </Text>
                </View>

                <View style={styles.overallCard}>
                  <Text style={styles.overallLabel}>OVERALL PROGRESS</Text>
                  <Text style={styles.overallValue}>68%</Text>
                  <Text style={styles.overallSub}>Mid-Year Checkpoint</Text>
                </View>
              </View>
            </GradientHero>

            {/* 2. Metrics Row */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricsBar}>
              <MetricTile icon="target" label="Active Goals" value={String(goals.length + (pendingGoal ? 1 : 0))} sub="2 BSC categories" accent={Colors.primary} />
              <MetricTile icon="check-circle-outline" label="Achieved" value="2" sub="of 5 this cycle" accent={Colors.success} />
              <MetricTile icon="clock-outline" label="Days to Year-End" value="186" sub="Oct 20, 2026" accent={Colors.warning} />
              <MetricTile icon="medal-outline" label="Mid-Year Rating" value="4.0 /5" sub="Above Average" accent="#8b5cf6" />
            </ScrollView>

            {/* 3. Performance Cycle Stepper */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Performance Cycle — 2026</Text>
              <Text style={styles.sectionSub}>Your journey through this year's review cycle</Text>
              <View style={styles.stepperContainer}>
                <View style={styles.stepperLine} />
                <View style={styles.stepperRow}>
                  <StepNode label="GOAL SETTING" num={1} completed />
                  <StepNode label="MID-YEAR REVIEW" num={2} active />
                  <StepNode label="YEAR-END REVIEW" num={3} />
                  <StepNode label="OUTCOMES" num={4} />
                </View>
              </View>
            </View>

            <View style={styles.splitRow}>
              {/* 4. My Goals Dashboard */}
              <View style={[styles.mainGoalCol, !isMobile && { flex: 2 }]}>
                <View style={styles.card}>
                  <View style={styles.goalsHead}>
                    <View>
                      <Text style={styles.cardTitle}>My Goals Dashboard</Text>
                      <Text style={styles.cardSub}>Balanced Scorecard — FY 2026</Text>
                    </View>
                    <Pressable style={styles.proposeBtn} onPress={() => setProposeModal(true)}>
                      <Ionicons name="add" size={16} color={Colors.textSecondary} />
                      <Text style={styles.proposeBtnText}>Propose Goal</Text>
                    </Pressable>
                  </View>

                  <View style={styles.goalList}>
                    {pendingGoal && (
                       <GoalRow {...pendingGoal} />
                    )}
                    {goals.map(g => (
                       <GoalRow key={g.id} {...g} />
                    ))}
                  </View>
                </View>
              </View>

              {/* 5. Rating & History */}
              <View style={[styles.sideCol, !isMobile && { flex: 1 }]}>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Mid-Year Rating</Text>
                  <Text style={styles.cardSub}>Reviewed by Maria Santos on Mar 12</Text>

                  <View style={styles.ratingBox}>
                    <Text style={styles.ratingValue}>4.0<Text style={styles.ratingMax}>/5</Text></Text>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4].map(s => <Ionicons key={s} name="star" size={14} color="#f59e0b" />)}
                      <Ionicons name="star-outline" size={14} color="#f59e0b" />
                    </View>
                    <Text style={styles.ratingLabel}>Above Average</Text>
                    {hasAcknowledged ? (
                       <View style={[styles.onTrackBadge, { backgroundColor: Colors.primaryLight }]}>
                          <Text style={[styles.onTrackText, { color: Colors.primary }]}>ACKNOWLEDGED</Text>
                       </View>
                    ) : (
                       <View style={styles.onTrackBadge}>
                          <Text style={styles.onTrackText}>ON TRACK</Text>
                       </View>
                    )}
                  </View>

                  <Pressable style={styles.viewDetailsBtn} onPress={() => setReviewModal(true)}>
                    <Ionicons name="document-text-outline" size={14} color={Colors.textSecondary} />
                    <Text style={styles.viewDetailsText}>View Review Details</Text>
                  </Pressable>
                </View>

                <View style={[styles.card, { marginTop: 12 }]}>
                  <Text style={styles.cardTitle}>Performance History</Text>
                  <Text style={styles.cardSub}>Past cycles</Text>
                  <View style={styles.historyList}>
                    <HistoryRow year="2025" score="4.2" label="Above Average" color="#3b82f6" />
                    <HistoryRow year="2024" score="3.5" label="Meets Expectations" color="#f59e0b" />
                    <HistoryRow year="2023" score="5.0" label="Excellent" color="#10b981" />
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* --- MODALS --- */}

        {/* 1. Propose Goal Modal */}
        <Modal visible={proposeModal} transparent animationType="slide" onRequestClose={() => setProposeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { maxHeight: height * 0.8 }]}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Propose New Goal</Text>
                <Pressable onPress={() => setProposeModal(false)}>
                  <Ionicons name="close" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>
              
              <ScrollView style={styles.sheetBody}>
                <Text style={styles.inputLabel}>GOAL TITLE</Text>
                <TextInput 
                   style={styles.input} 
                   placeholder="e.g. Automate Customer Feedback"
                   value={newGoal.title}
                   onChangeText={t => setNewGoal({...newGoal, title: t})}
                />

                <Text style={styles.inputLabel}>BSC CATEGORY</Text>
                <View style={styles.categoryPicker}>
                  {(["FINANCIAL", "CUSTOMER", "INTERNAL", "LEARNING"] as BSCCategory[]).map(cat => (
                    <Pressable 
                      key={cat} 
                      onPress={() => setNewGoal({...newGoal, category: cat})}
                      style={[styles.catOption, newGoal.category === cat && styles.catOptionActive]}
                    >
                      <Text style={[styles.catOptionText, newGoal.category === cat && styles.catOptionTextActive]}>{cat}</Text>
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.inputLabel}>KPI DESCRIPTION</Text>
                <TextInput 
                   multiline 
                   style={styles.textArea} 
                   placeholder="How will this be measured? Describe the target state."
                   value={newGoal.kpi}
                   onChangeText={t => setNewGoal({...newGoal, kpi: t})}
                />

                <View style={styles.inputRow}>
                  <View style={{flex: 1, marginRight: 10}}>
                    <Text style={styles.inputLabel}>TARGET VALUE</Text>
                    <TextInput style={styles.input} placeholder="e.g. 95%" value={newGoal.target} onChangeText={t => setNewGoal({...newGoal, target: t})} />
                  </View>
                  <View style={{flex: 1}}>
                    <Text style={styles.inputLabel}>DEADLINE</Text>
                    <TextInput style={styles.input} placeholder="YYYY-MM-DD" value={newGoal.deadline} onChangeText={t => setNewGoal({...newGoal, deadline: t})} />
                  </View>
                </View>

                <Pressable style={styles.submitBtn} onPress={handleProposeGoal}>
                  <Text style={styles.submitBtnText}>Submit for Approval</Text>
                </Pressable>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* 2. Review Details Modal */}
        <Modal visible={reviewModal} transparent animationType="slide" onRequestClose={() => setReviewModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { maxHeight: height * 0.9 }]}>
              <View style={styles.sheetHeader}>
                <View>
                  <Text style={styles.sheetTitle}>Mid-Year Performance Review</Text>
                  <Text style={styles.sheetSub}>FY 2026 • Cycle: Mid-Year</Text>
                </View>
                <Pressable onPress={() => setReviewModal(false)}>
                  <Ionicons name="close" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>

              <ScrollView style={styles.sheetBody} showsVerticalScrollIndicator={false}>
                <View style={styles.reviewCard}>
                   <Text style={styles.reviewSectionTitle}>Goal Checklist</Text>
                   <View style={styles.checklist}>
                      <CheckItem label="Reduce operational cost by 15%" checked />
                      <CheckItem label="Achieve 8 client SLAs by Q4" checked />
                      <CheckItem label="Automate 3 quarterly reports" checked />
                      <CheckItem label="Complete AWS Solutions Architect cert" />
                      <CheckItem label="Lead onboarding for 5 new hires" />
                   </View>

                   <View style={styles.divider} />

                   <Text style={styles.reviewSectionTitle}>Overall Rating</Text>
                   <View style={styles.likertRow}>
                      {[1, 2, 3, 4, 5].map(v => (
                         <View key={v} style={[styles.likertBox, v === 4 && styles.likertActive]}>
                            <Text style={[styles.likertText, v === 4 && styles.likertTextActive]}>{v}</Text>
                         </View>
                      ))}
                   </View>
                   <View style={styles.likertLabels}>
                      <Text style={styles.likertSub}>POOR</Text>
                      <Text style={styles.likertSub}>MEETS</Text>
                      <Text style={styles.likertSub}>EXCELLENT</Text>
                   </View>

                   <View style={styles.divider} />

                   <View style={styles.metaRow}>
                      <View>
                         <Text style={styles.metaLabel}>REVIEWER</Text>
                         <Text style={styles.metaVal}>Maria Santos</Text>
                      </View>
                      <View style={{alignItems: 'flex-end'}}>
                         <Text style={styles.metaLabel}>DATE SIGNED</Text>
                         <Text style={styles.metaVal}>Mar 12, 2026</Text>
                      </View>
                   </View>

                   <View style={styles.commentBox}>
                      <Text style={styles.metaLabel}>MANAGER COMMENTS</Text>
                      <Text style={styles.commentText}>
                         "Excellent work on the cost reduction initiative. You've shown great ownership in the automation project. Keep up the momentum on AWS certification to reach Lead Dev requirements by year-end."
                      </Text>
                   </View>
                </View>

                {!hasAcknowledged && (
                   <Pressable style={styles.acknowledgeBtn} onPress={() => { setHasAcknowledged(true); setReviewModal(false); }}>
                      <Text style={styles.acknowledgeBtnText}>Acknowledge Review</Text>
                   </Pressable>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

      </View>
    </SafeAreaView>
  );
};

function CheckItem({ label, checked }: any) {
   return (
      <View style={styles.checkItem}>
         <View style={[styles.checkBox, checked && styles.checkBoxActive]}>
            {checked && <Ionicons name="checkmark" size={14} color="#FFF" />}
         </View>
         <Text style={[styles.checkLabel, checked && styles.checkLabelActive]}>{label}</Text>
      </View>
   )
}

function MetricTile({ icon, label, value, sub, accent }: any) {
  return (
    <View style={styles.metricTile}>
      <View style={[styles.metricIconWrap, { backgroundColor: accent + "15" }]}>
        <MaterialCommunityIcons name={icon} size={18} color={accent} />
      </View>
      <View>
        <Text style={styles.metricLabel}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
        <Text style={styles.metricSub}>{sub}</Text>
      </View>
    </View>
  );
}

function StepNode({ label, num, active, completed }: any) {
  return (
    <View style={styles.stepNode}>
      <View style={[
        styles.stepCircle,
        active && styles.stepCircleActive,
        completed && styles.stepCircleCompleted
      ]}>
        {completed ? (
          <Ionicons name="checkmark" size={12} color="#FFF" />
        ) : (
          <Text style={[styles.stepNum, active && styles.stepNumActive]}>{num}</Text>
        )}
      </View>
      <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{label}</Text>
    </View>
  );
}

function GoalRow({ category, title, desc, progress, status, statusColor, isPending }: any) {
  return (
    <View style={styles.goalRow}>
      <View style={styles.goalTop}>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{category}</Text>
        </View>
        <View style={styles.goalStatusWrap}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusLabel, { color: statusColor }]}>{status}</Text>
        </View>
      </View>

      <Text style={styles.goalTitle}>{title}</Text>
      <Text style={styles.goalDesc}>{desc}</Text>

      {isPending ? (
        <View style={styles.pendingBarRow}>
          <Text style={styles.pendingText}>Pending Manager Approval</Text>
          <Text style={styles.pendingDate}>Submitted Just Now</Text>
        </View>
      ) : (
        <View style={styles.progressSection}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${progress}%`, backgroundColor: statusColor }]} />
          </View>
          <Text style={styles.progressPercent}>{progress}%</Text>
        </View>
      )}
    </View>
  );
}

function HistoryRow({ year, score, label, color }: any) {
  return (
    <View style={styles.historyRow}>
      <View>
        <Text style={styles.historyYear}>{year}</Text>
        <Text style={styles.historyAnnual}>ANNUAL</Text>
      </View>
      <View style={styles.historyCenter}>
        <View style={[styles.historyScoreBadge, { backgroundColor: color }]}>
          <Text style={styles.historyScoreText}>{score}</Text>
        </View>
        <View>
          <Text style={styles.historyLabel}>{label}</Text>
          <Text style={styles.historyPass}>PASS</Text>
        </View>
      </View>
      <Pressable style={styles.downloadBtn}>
        <Ionicons name="download-outline" size={14} color={Colors.textMuted} />
      </Pressable>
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
  heroTextContent: { flex: 1, paddingRight: 10 },
  heroEyebrow: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: "#FFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 11, lineHeight: 16, marginTop: 6 },
  overallCard: { backgroundColor: "rgba(255,255,255,0.12)", padding: 12, borderRadius: 16, alignItems: "center", minWidth: 100 },
  overallLabel: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "800" },
  overallValue: { color: "#FFF", fontSize: 24, fontWeight: "800", marginVertical: 2 },
  overallSub: { color: "rgba(255,255,255,0.8)", fontSize: 9, fontWeight: "600" },
  
  metricsBar: { gap: 10, paddingRight: 10, marginVertical: 4 },
  metricTile: { backgroundColor: Colors.bgCard, borderRadius: 16, padding: 14, minWidth: 140, flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderColor: Colors.border },
  metricIconWrap: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  metricLabel: { color: Colors.textMuted, fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  metricValue: { color: Colors.textPrimary, fontSize: 18, fontWeight: "800", marginTop: 1 },
  metricSub: { color: Colors.textMuted, fontSize: 10, marginTop: 1 },

  card: { backgroundColor: Colors.bgCard, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: Colors.border },
  sectionTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  sectionSub: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  
  stepperContainer: { marginTop: 20, position: "relative" },
  stepperLine: { position: "absolute", top: 12, left: "10%", right: "10%", height: 2, backgroundColor: Colors.border },
  stepperRow: { flexDirection: "row", justifyContent: "space-between" },
  stepNode: { alignItems: "center", width: "25%" },
  stepCircle: { width: 24, height: 24, borderRadius: 12, backgroundColor: "#FFF", borderWidth: 2, borderColor: Colors.border, alignItems: "center", justifyContent: "center" },
  stepCircleActive: { borderColor: Colors.primary },
  stepCircleCompleted: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stepNum: { fontSize: 10, fontWeight: "800", color: Colors.textMuted },
  stepNumActive: { color: Colors.primary },
  stepLabel: { fontSize: 8, fontWeight: "800", textAlign: "center", marginTop: 8, color: Colors.textMuted, textTransform: "uppercase" },
  stepLabelActive: { color: Colors.primary },

  splitRow: { gap: 12 },
  goalsHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 15 },
  cardTitle: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  cardSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },
  proposeBtn: { flexDirection: "row", alignItems: "center", backgroundColor: Colors.bgSubtle, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  proposeBtnText: { color: Colors.textSecondary, fontSize: 11, fontWeight: "700" },

  goalList: { gap: 12 },
  goalRow: { padding: 12, backgroundColor: "#FAFAFA", borderRadius: 14, borderWidth: 1, borderColor: "#F1F1F1" },
  goalTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  categoryBadge: { backgroundColor: Colors.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  categoryText: { color: Colors.primary, fontSize: 8, fontWeight: "800" },
  goalStatusWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusLabel: { fontSize: 10, fontWeight: "700" },
  goalTitle: { color: Colors.textPrimary, fontSize: 13, fontWeight: "800", marginBottom: 3 },
  goalDesc: { color: Colors.textMuted, fontSize: 11, lineHeight: 15, marginBottom: 10 },
  progressSection: { flexDirection: "row", alignItems: "center", gap: 10 },
  progressTrack: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, overflow: "hidden" },
  progressBar: { height: "100%", borderRadius: 3 },
  progressPercent: { color: Colors.textPrimary, fontSize: 11, fontWeight: "800", minWidth: 30, textAlign: "right" },
  pendingBarRow: { flexDirection: "row", justifyContent: "space-between" },
  pendingText: { color: "#8b5cf6", fontSize: 10, fontWeight: '700', fontStyle: "italic" },
  pendingDate: { color: Colors.textMuted, fontSize: 10 },

  ratingBox: { alignItems: "center", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: Colors.bgSubtle, marginBottom: 12 },
  ratingValue: { fontSize: 36, fontWeight: "800", color: Colors.textPrimary },
  ratingMax: { fontSize: 18, color: Colors.textMuted },
  starsRow: { flexDirection: "row", gap: 2, marginVertical: 4 },
  ratingLabel: { color: Colors.textPrimary, fontSize: 13, fontWeight: "700" },
  onTrackBadge: { backgroundColor: Colors.successLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, marginTop: 8 },
  onTrackText: { color: Colors.success, fontSize: 10, fontWeight: "900" },
  viewDetailsBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: Colors.bgApp, padding: 10, borderRadius: 10, gap: 6 },
  viewDetailsText: { color: Colors.textSecondary, fontSize: 12, fontWeight: "700" },

  historyList: { gap: 14, marginTop: 15 },
  historyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  historyYear: { color: Colors.textPrimary, fontSize: 15, fontWeight: "800" },
  historyAnnual: { color: Colors.textMuted, fontSize: 9, fontWeight: "700" },
  historyCenter: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1, marginLeft: 15 },
  historyScoreBadge: { width: 34, height: 34, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  historyScoreText: { color: "#FFF", fontSize: 14, fontWeight: "800" },
  historyLabel: { color: Colors.textPrimary, fontSize: 12, fontWeight: "700" },
  historyPass: { color: Colors.success, fontSize: 9, fontWeight: "800" },
  downloadBtn: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.bgSubtle, alignItems: "center", justifyContent: "center" },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  sheetSub: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  sheetBody: { marginBottom: 20 },
  
  inputLabel: { fontSize: 10, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 8, letterSpacing: 0.5 },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, fontSize: 14, color: Colors.textPrimary, marginBottom: 16 },
  textArea: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, fontSize: 14, color: Colors.textPrimary, height: 80, textAlignVertical: 'top', marginBottom: 16 },
  inputRow: { flexDirection: 'row' },
  
  categoryPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  catOption: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.bgApp, borderWidth: 1, borderColor: Colors.border },
  catOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catOptionText: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary },
  catOptionTextActive: { color: '#FFF' },

  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 10 },
  submitBtnText: { color: '#FFF', fontSize: 14, fontWeight: '800' },

  reviewCard: { backgroundColor: '#FAFAFA', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border },
  reviewSectionTitle: { fontSize: 12, fontWeight: '800', color: Colors.textPrimary, marginBottom: 12 },
  checklist: { gap: 10 },
  checkItem: { flexDirection: 'row', alignItems: 'center' },
  checkBox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  checkBoxActive: { backgroundColor: Colors.success, borderColor: Colors.success },
  checkLabel: { fontSize: 13, color: Colors.textMuted, fontWeight: '600' },
  checkLabelActive: { color: Colors.textPrimary },
  
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 16 },
  
  likertRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  likertBox: { flex: 1, height: 44, borderRadius: 12, backgroundColor: Colors.bgApp, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  likertActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  likertText: { fontSize: 16, fontWeight: '800', color: Colors.textMuted },
  likertTextActive: { color: '#FFF' },
  likertLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  likertSub: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder },

  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 4 },
  metaVal: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  
  commentBox: { marginTop: 15, backgroundColor: '#FFF', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: Colors.border },
  commentText: { fontSize: 12, color: Colors.textSecondary, lineHeight: 18, fontStyle: 'italic' },
  
  acknowledgeBtn: { backgroundColor: Colors.sidebarBg, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 24 },
  acknowledgeBtnText: { color: '#FFF', fontSize: 14, fontWeight: '800' },
});
