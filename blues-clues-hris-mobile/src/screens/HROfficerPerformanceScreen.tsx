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
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { Header } from "../components/Header";
import { GradientHero } from "../components/GradientHero";
import { MetricCard } from "../components/MetricCard";
import { Colors } from "../constants/colors";
import { UserSession } from "../services/auth";

type TabType = "All" | "Goals" | "Reviews" | "PIPs" | "Bonuses";

interface ApprovalItem {
  id: string;
  type: "Goal" | "Review" | "PIP" | "Bonus" | "Promotion";
  title: string;
  employee: string;
  metadata: string;
  status: string;
  icon: any;
}

const MOCK_APPROVALS: ApprovalItem[] = [
  { id: "1", type: "Goal", title: "Goal Approval", employee: "Yuan Kelvin", metadata: "Submitted by Maria Santos • 3 hours ago • Internal BSC", status: "Pending", icon: "bullseye-arrow" },
  { id: "2", type: "Review", title: "Year-End Review", employee: "Andrei Montaniel", metadata: "Submitted by Maria Santos • 1 day ago • Rating 4.0 • Pass", status: "Pending", icon: "clipboard-check-outline" },
  { id: "3", type: "PIP", title: "PIP Initiation", employee: "James Cruz", metadata: "Submitted by Maria Santos • 2 days ago • 1st PIP of 2", status: "Pending", icon: "alert-circle-outline" },
  { id: "4", type: "Bonus", title: "Bonus Recommendation", employee: "Karl Siquian", metadata: "Submitted by Maria Santos • 2 days ago • ₱95,000 (system-computed)", status: "Pending", icon: "cash-multiple" },
  { id: "5", type: "Promotion", title: "Promotion Nomination", employee: "Andrei Montaniel", metadata: "Senior Dev → Lead Developer • submitted 3 days ago", status: "Pending", icon: "trending-up" },
];

const MOCK_VIOLATIONS = [
  { id: "1", employee: "James Cruz", type: "Attendance", severity: "HIGH", date: "Apr 15", avatar: "JC" },
  { id: "2", employee: "Rica Gomez", type: "Policy", severity: "MEDIUM", date: "Apr 12", avatar: "RG" },
  { id: "3", employee: "James Cruz", type: "Misconduct", severity: "CRITICAL", date: "Apr 10", avatar: "JC" },
  { id: "4", employee: "Ben Reyes", type: "Performance", severity: "LOW", date: "Apr 8", avatar: "BR" },
];

const MOCK_CB_OUTCOMES = [
  { id: "1", employee: "Andrei Montaniel", type: "Performance Bonus", current: "₱65,000/mo", amount: "+₱85,000", status: "Approved", avatar: "AM" },
  { id: "2", employee: "Karl Siquian", type: "Merit Increase (8%)", current: "₱72,000/mo", amount: "+₱5,760/mo", status: "Approved", avatar: "KS" },
  { id: "3", employee: "Yuan Kelvin", type: "Performance Bonus", current: "₱68,000/mo", amount: "+₱75,000", status: "Pending", avatar: "YK" },
];

export const HROfficerPerformanceScreen = ({ route, navigation }: any) => {
  const session: UserSession = route.params.session;
  const { width } = useWindowDimensions();
  const isMobile = width < 900;
  
  const [activeTab, setActiveTab] = useState<TabType>("All");
  const [approvals, setApprovals] = useState<ApprovalItem[]>(MOCK_APPROVALS);
  const [violations, setViolations] = useState(MOCK_VIOLATIONS);
  const [cbOutcomes, setCbOutcomes] = useState(MOCK_CB_OUTCOMES);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [expandedSection, setExpandedSection] = useState<"employee" | "type" | "severity" | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReviewItem, setSelectedReviewItem] = useState<ApprovalItem | null>(null);
  const [reviewComment, setReviewComment] = useState("");
  const [violationForm, setViolationForm] = useState({
    employee: "James Cruz",
    type: "Attendance",
    severity: "Critical",
    description: "Missed 3 consecutive sprint check-ins without notice.",
    evidenceFile: null as string | null
  });

  const filteredApprovals = approvals.filter(item => {
    if (activeTab === "All") return true;
    if (activeTab === "Goals") return item.type === "Goal";
    if (activeTab === "Reviews") return item.type === "Review";
    if (activeTab === "PIPs") return item.type === "PIP";
    if (activeTab === "Bonuses") return item.type === "Bonus";
    return true;
  });

  const handleApprove = (item: ApprovalItem) => {
    setApprovals(prev => prev.map(approval => approval.id === item.id ? { ...approval, status: "Approved" } : approval));
  };

  const handleReview = (item: ApprovalItem) => {
    setSelectedReviewItem(item);
    setReviewComment("");
    setShowReviewModal(true);
  };

  const submitReview = (action: "Confirm" | "Reject") => {
    if (action === "Confirm" && selectedReviewItem) {
      setApprovals(prev => prev.map(a => a.id === selectedReviewItem.id ? { ...a, status: "Approved" } : a));
    }
    setShowReviewModal(false);
  };

  const isViolationFormComplete = !!(
    violationForm.employee && 
    violationForm.type && 
    violationForm.severity && 
    violationForm.description.trim()
  );

  const handleLogViolation = () => {
    if (!isViolationFormComplete) return;

    const newViolation = {
      id: Date.now().toString(),
      employee: violationForm.employee,
      type: violationForm.type,
      severity: violationForm.severity.toUpperCase(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      avatar: violationForm.employee.split(' ').map(n => n[0]).join('').toUpperCase()
    };

    setViolations(prev => [newViolation, ...prev]);
    setShowViolationModal(false);
    setViolationForm({
      employee: "James Cruz",
      type: "Attendance",
      severity: "Critical",
      description: "",
      evidenceFile: null
    });
  };

  const handlePickEvidence = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/*"],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setViolationForm(prev => ({ ...prev, evidenceFile: result.assets[0].name }));
      }
    } catch (err) {
      console.error("Document picking failed", err);
    }
  };

  const handlePushToPayslip = (id: string) => {
    setCbOutcomes(prev => prev.map(o => o.id === id ? { ...o, status: 'Pushed' } : o));
    alert("Record successfully synchronized with Payroll module.");
  };

  const handleApplyAllOutcomes = () => {
    setCbOutcomes(prev => prev.map(o => ({ ...o, status: 'Pushed' })));
    alert("All approved outcomes have been pushed to payroll.");
  };

  const PICKER_OPTIONS = {
    employee: ["James Cruz", "Andrei Montaniel", "Yuan Kelvin", "Maria Santos", "Karl Siquian", "Rica Gomez", "Ben Reyes"],
    type: ["Attendance", "Policy", "Misconduct", "Performance", "Security"],
    severity: ["Low", "Medium", "High", "Critical"]
  };

  const handleSelectOption = (field: "employee" | "type" | "severity", val: string) => {
    setViolationForm(prev => ({ ...prev, [field]: val }));
    setExpandedSection(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.rootRow}>
        {!isMobile && (
          <Sidebar
            role="hr"
            userName={session.name}
            email={session.email}
            activeScreen="Performance"
            navigation={navigation}
          />
        )}

        <View style={styles.mainCol}>
          {isMobile ? (
            <MobileRoleMenu
              role="hr"
              userName={session.name}
              email={session.email}
              activeScreen="Performance"
              navigation={navigation}
            />
          ) : (
            <Header role="hr" userName={session.name} />
          )}

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* 1. Header / Hero */}
            <GradientHero style={styles.hero}>
              <View style={styles.heroLayout}>
                <View style={styles.heroLeft}>
                  <Text style={styles.heroEyebrow}>PERFORMANCE MANAGEMENT</Text>
                  <Text style={styles.heroTitle}>Performance Overview — Q2 2026</Text>
                  <Text style={styles.heroSub}>
                    System-wide performance across 142 employees. {approvals.filter(a => a.status === "Pending").length} items need your countersignature. {violations.length} total violations logged.
                  </Text>
                </View>
                <View style={styles.passRateCard}>
                  <Text style={styles.passLabel}>PASS RATE</Text>
                  <Text style={styles.passValue}>87%</Text>
                  <Text style={styles.passSub}>Last cycle</Text>
                </View>
              </View>
            </GradientHero>

            {/* 2. Metric Cards */}
            <View style={styles.metricsRow}>
              <MetricCard label="Total Employees" value="142" sub="across 8 departments" trend="" />
              <MetricCard label="Pending Approval" value={approvals.filter(a => a.status === "Pending").length.toString()} sub="needs your sign-off" trend="" alert={true} />
            </View>
            <View style={styles.metricsRow}>
              <MetricCard label="Active Violations" value={violations.length.toString()} sub="recorded system-wide" trend="" alert={true} />
              <MetricCard label="Bonuses Pending" value="₱2.4M" sub="18 employees" trend="" />
            </View>

            {/* 3. Approval Inbox */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardTitle}>Approval Inbox — Performance</Text>
                  <Text style={styles.cardSubtitle}>Extends Sprint 4's unified Approval Inbox</Text>
                </View>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
                {["All", "Goals", "Reviews", "PIPs", "Bonuses"].map((tab) => (
                  <Pressable 
                    key={tab} 
                    onPress={() => setActiveTab(tab as TabType)}
                    style={[styles.tabChip, activeTab === tab && styles.tabChipActive]}
                  >
                    <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                      {tab}{tab === "All" ? ` (${approvals.filter(a => a.status === "Pending").length})` : ""}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.listContainer}>
                {filteredApprovals.map((item) => (
                  <View key={item.id} style={styles.approvalRow}>
                    <View style={styles.approvalIcon}>
                      <MaterialCommunityIcons name={item.icon} size={20} color={Colors.primary} />
                    </View>
                    <View style={styles.approvalMain}>
                      <Text style={styles.approvalTitle}>{item.title} — <Text style={styles.employeeName}>{item.employee}</Text></Text>
                      <Text style={styles.approvalMeta}>{item.metadata}</Text>
                      <View style={styles.approvalActions}>
                        {item.status === "Approved" ? (
                          <View style={styles.approvedBadge}>
                            <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                            <Text style={styles.approvedText}>Approved</Text>
                          </View>
                        ) : (
                          <>
                            <Pressable style={styles.approveBtn} onPress={() => handleApprove(item)}>
                              <Text style={styles.approveBtnText}>Approve</Text>
                            </Pressable>
                            <Pressable style={styles.reviewBtn} onPress={() => handleReview(item)}>
                              <Text style={styles.reviewBtnText}>Review</Text>
                            </Pressable>
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* 4. Violation Log */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View>
                  <Text style={styles.cardTitle}>Violation Log</Text>
                  <Text style={styles.cardSubtitle}>Recent entries</Text>
                </View>
                <Pressable style={styles.logViolationBtn} onPress={() => setShowViolationModal(true)}>
                  <Ionicons name="add" size={16} color="#FFF" />
                  <Text style={styles.logViolationText}>Log Violation</Text>
                </Pressable>
              </View>

              <View style={styles.recentViolations}>
                {violations.map((v) => (
                  <View key={v.id} style={styles.violationItem}>
                    <View style={[styles.miniAvatar, {backgroundColor: Colors.primaryLight}]}>
                      <Text style={{color: Colors.primary, fontWeight: '800', fontSize: 10}}>{v.avatar}</Text>
                    </View>
                    <View style={{flex: 1, marginLeft: 10}}>
                       <Text style={styles.vName}>{v.employee}</Text>
                       <Text style={styles.vType}>{v.type}</Text>
                    </View>
                    <View style={[styles.severityBadge, {backgroundColor: getSeverityBg(v.severity)}]}>
                       <Text style={[styles.severityText, {color: getSeverityColor(v.severity)}]}>{v.severity}</Text>
                    </View>
                    <Text style={styles.vDate}>{v.date}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* 5. C&B Outcome Processing */}
            <View style={[styles.card, {marginBottom: 40}]}>
               <View style={styles.cardHeaderRow}>
                  <View>
                    <Text style={styles.cardTitle}>C&B Outcome Processing</Text>
                    <Text style={styles.cardSubtitle}>Approved bonuses and merit increases ready to push to payroll</Text>
                  </View>
               </View>

               <View style={styles.listContainer}>
                  {cbOutcomes.map((o) => (
                    <View key={o.id} style={styles.outcomeItem}>
                       <View style={styles.outcomeRowHeader}>
                          <View style={[styles.avatarCircle, {backgroundColor: Colors.bgSubtle}]}>
                             <Text style={{fontWeight: '800', color: Colors.textSecondary}}>{o.avatar}</Text>
                          </View>
                          <View style={{flex: 1, marginLeft: 12}}>
                             <Text style={styles.outcomeName}>{o.employee}</Text>
                             <Text style={styles.outcomeType}>{o.type}</Text>
                          </View>
                          <View style={[styles.statusTag, {backgroundColor: o.status === 'Approved' ? Colors.successLight : o.status === 'Pushed' ? Colors.primaryLight : Colors.warningLight}]}>
                             <Text style={{color: o.status === 'Approved' ? Colors.successText : o.status === 'Pushed' ? Colors.primary : Colors.warningText, fontSize: 10, fontWeight: '800'}}>{o.status}</Text>
                          </View>
                       </View>
                       <View style={styles.outcomeDetails}>
                          <View style={styles.outcomeStat}>
                             <Text style={styles.outcomeLabel}>CURRENT SALARY</Text>
                             <Text style={styles.outcomeVal}>{o.current}</Text>
                          </View>
                          <View style={styles.outcomeStat}>
                             <Text style={styles.outcomeLabel}>AMOUNT</Text>
                             <Text style={[styles.outcomeVal, {color: Colors.successText}]}>{o.amount}</Text>
                          </View>
                       </View>
                       <Pressable 
                          style={o.status === 'Approved' ? styles.pushBtn : styles.reviewBtnMini}
                          disabled={o.status === 'Pushed'}
                          onPress={() => handlePushToPayslip(o.id)}
                       >
                          <Text style={o.status === 'Approved' ? styles.pushBtnText : styles.reviewBtnMiniText}>
                             {o.status === 'Approved' ? 'Push to Payslip' : o.status === 'Pushed' ? 'In Payroll Record' : 'Review Outcome'}
                          </Text>
                       </Pressable>
                    </View>
                  ))}
               </View>

               <Pressable style={styles.applyAllBtn} onPress={handleApplyAllOutcomes}>
                  <Feather name="upload" size={14} color="#FFF" />
                  <Text style={styles.applyAllText}>Apply All to Salary Records</Text>
               </Pressable>
            </View>
          </ScrollView>
        </View>

        {/* Log Violation Modal */}
        <Modal visible={showViolationModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <KeyboardAvoidingView 
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={{ width: '100%', justifyContent: 'flex-end' }}
            >
              <View style={styles.modalSheet}>
              <View style={styles.sheetHeader}>
                <View>
                  <Text style={styles.sheetTitle}>Log New Violation</Text>
                  <Text style={styles.sheetSub}>Record architectural or behavioral policy breaches</Text>
                </View>
                <Pressable onPress={() => setShowViolationModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={{ zIndex: 3 }}>
                  <Text style={styles.formLabel}>SELECT EMPLOYEE</Text>
                  <Pressable style={styles.inputBox} onPress={() => setExpandedSection(expandedSection === "employee" ? null : "employee")}>
                     <Text style={styles.inputText}>{violationForm.employee}</Text>
                     <Feather name={expandedSection === "employee" ? "chevron-up" : "chevron-down"} size={14} color={Colors.textMuted} />
                  </Pressable>
                  {expandedSection === "employee" && (
                    <View style={styles.inlinePicker}>
                      {PICKER_OPTIONS.employee.map(opt => (
                        <Pressable key={opt} style={styles.inlineOption} onPress={() => handleSelectOption("employee", opt)}>
                          <Text style={[styles.inlineOptionText, violationForm.employee === opt && styles.inlineOptionActive]}>{opt}</Text>
                          {violationForm.employee === opt && <Ionicons name="checkmark" size={14} color={Colors.primary} />}
                        </Pressable>
                      ))}
                    </View>
                  )}
                </View>
                
                <View style={[styles.formRow, { zIndex: 2 }]}>
                   <View style={{flex: 1, marginRight: 10, zIndex: 2}}>
                      <Text style={styles.formLabel}>VIOLATION TYPE</Text>
                      <Pressable style={styles.inputBox} onPress={() => setExpandedSection(expandedSection === "type" ? null : "type")}>
                         <Text style={styles.inputText}>{violationForm.type}</Text>
                         <Feather name={expandedSection === "type" ? "chevron-up" : "chevron-down"} size={14} color={Colors.textMuted} />
                      </Pressable>
                      {expandedSection === "type" && (
                        <View style={styles.inlinePicker}>
                          {PICKER_OPTIONS.type.map(opt => (
                            <Pressable key={opt} style={styles.inlineOption} onPress={() => handleSelectOption("type", opt)}>
                              <Text style={[styles.inlineOptionText, violationForm.type === opt && styles.inlineOptionActive]}>{opt}</Text>
                              {violationForm.type === opt && <Ionicons name="checkmark" size={14} color={Colors.primary} />}
                            </Pressable>
                          ))}
                        </View>
                      )}
                   </View>
                   <View style={{flex: 1}}>
                      <Text style={styles.formLabel}>SEVERITY</Text>
                      <Pressable style={styles.inputBox} onPress={() => setExpandedSection(expandedSection === "severity" ? null : "severity")}>
                         <Text style={styles.inputText}>{violationForm.severity}</Text>
                         <Feather name={expandedSection === "severity" ? "chevron-up" : "chevron-down"} size={14} color={Colors.textMuted} />
                      </Pressable>
                      {expandedSection === "severity" && (
                        <View style={styles.inlinePicker}>
                          {PICKER_OPTIONS.severity.map(opt => (
                            <Pressable key={opt} style={styles.inlineOption} onPress={() => handleSelectOption("severity", opt)}>
                              <Text style={[styles.inlineOptionText, violationForm.severity === opt && styles.inlineOptionActive]}>{opt}</Text>
                              {violationForm.severity === opt && <Ionicons name="checkmark" size={14} color={Colors.primary} />}
                            </Pressable>
                          ))}
                        </View>
                      )}
                   </View>
                </View>

                <Text style={styles.formLabel}>DESCRIPTION</Text>
                <TextInput 
                  multiline 
                  style={styles.textArea} 
                  value={violationForm.description}
                  onChangeText={t => setViolationForm({...violationForm, description: t})}
                  placeholder="Enter violation details..."
                />

                <Text style={styles.formLabel}>SUPPORTING EVIDENCE</Text>
                <Pressable 
                  style={[styles.inputBox, violationForm.evidenceFile && { borderColor: Colors.primary, backgroundColor: Colors.primaryLight }]} 
                  onPress={handlePickEvidence}
                >
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                    <Feather name={violationForm.evidenceFile ? "file-text" : "upload-cloud"} size={18} color={violationForm.evidenceFile ? Colors.primary : Colors.textMuted} />
                    <Text style={[styles.inputText, violationForm.evidenceFile && { color: Colors.primary }]}>
                      {violationForm.evidenceFile || "Upload Image, PDF or Document"}
                    </Text>
                  </View>
                  {violationForm.evidenceFile && <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />}
                </Pressable>

                <View style={styles.suggestionBox}>
                  <Text style={styles.suggestionText}>
                    <Text style={{fontWeight: '800'}}>System Suggestion:</Text> Issue formal warning based on past 2 incidents.
                  </Text>
                </View>

                <Pressable 
                  style={[styles.submitBtn, !isViolationFormComplete && { opacity: 0.5 }]} 
                  onPress={handleLogViolation}
                  disabled={!isViolationFormComplete}
                >
                  <Text style={styles.submitBtnText}>Submit Violation Record</Text>
                </Pressable>

                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
            </KeyboardAvoidingView>
          </View>
        </Modal>

        {/* Review Item Modal */}
        <Modal visible={showReviewModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalSheet, { borderTopLeftRadius: 32, borderTopRightRadius: 32 }]}>
              <View style={styles.sheetHeader}>
                <View>
                  <Text style={styles.sheetTitle}>Item Review</Text>
                  <Text style={styles.sheetSub}>Perform countersignature or request corrections</Text>
                </View>
                <Pressable onPress={() => setShowReviewModal(false)} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={Colors.textMuted} />
                </Pressable>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {selectedReviewItem && (
                  <View style={styles.reviewDetailCard}>
                    <View style={styles.detailHeader}>
                       <View style={styles.detailIconBox}>
                          <MaterialCommunityIcons name={selectedReviewItem.icon} size={28} color={Colors.primary} />
                       </View>
                       <View style={{ flex: 1, marginLeft: 16 }}>
                          <Text style={styles.detailType}>{selectedReviewItem.type.toUpperCase()}</Text>
                          <Text style={styles.detailTitle}>{selectedReviewItem.title}</Text>
                       </View>
                    </View>
                    
                    <View style={styles.detailBody}>
                       <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>EMPLOYEE</Text>
                          <Text style={styles.detailVal}>{selectedReviewItem.employee}</Text>
                       </View>
                       <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>SUBMISSION INFO</Text>
                          <Text style={styles.detailValSecondary}>{selectedReviewItem.metadata}</Text>
                       </View>
                       <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>STATUS</Text>
                          <View style={styles.statusBadgeSmall}>
                             <Text style={styles.statusTextSmall}>{selectedReviewItem.status}</Text>
                          </View>
                       </View>
                    </View>
                  </View>
                )}

                <Text style={[styles.formLabel, { marginTop: 20 }]}>REVIEWER COMMENTS</Text>
                <TextInput 
                  multiline 
                  style={styles.textArea} 
                  placeholder="Add your notes or feedback here..."
                  value={reviewComment}
                  onChangeText={setReviewComment}
                />

                <View style={styles.reviewActionsGrid}>
                  <Pressable 
                    style={[styles.submitBtn, { flex: 1, marginTop: 0, backgroundColor: Colors.bgSubtle, borderWidth: 1, borderColor: Colors.border }]} 
                    onPress={() => submitReview("Reject")}
                  >
                    <Text style={[styles.submitBtnText, { color: Colors.textSecondary }]}>Request Changes</Text>
                  </Pressable>
                  <Pressable 
                    style={[styles.submitBtn, { flex: 1, marginTop: 0 }]} 
                    onPress={() => submitReview("Confirm")}
                  >
                    <Text style={styles.submitBtnText}>Confirm & Sign-off</Text>
                  </Pressable>
                </View>

                <View style={{ height: 40 }} />
              </ScrollView>
            </View>
          </View>
        </Modal>


      </View>
    </SafeAreaView>
  );
};

const getSeverityBg = (s: string) => {
  if (s === 'HIGH' || s === 'CRITICAL') return Colors.dangerLight;
  if (s === 'MEDIUM') return Colors.warningLight;
  return Colors.bgSubtle;
}
const getSeverityColor = (s: string) => {
  if (s === 'HIGH' || s === 'CRITICAL') return Colors.danger;
  if (s === 'MEDIUM') return Colors.warningText;
  return Colors.textMuted;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bgApp },
  rootRow: { flex: 1, flexDirection: "row" },
  mainCol: { flex: 1 },
  content: { padding: 12, gap: 12 },
  hero: { borderRadius: 20, padding: 20 },
  heroLayout: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heroLeft: { flex: 1, paddingRight: 15 },
  heroEyebrow: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: "#FFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
  heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 18, marginTop: 8 },
  passRateCard: { backgroundColor: "rgba(255,255,255,0.12)", padding: 14, borderRadius: 20, alignItems: "center", minWidth: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  passLabel: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "800" },
  passValue: { color: "#22c55e", fontSize: 28, fontWeight: "800", marginVertical: 2 },
  passSub: { color: "rgba(255,255,255,0.8)", fontSize: 9, fontWeight: "600" },

  metricsRow: { flexDirection: "row", gap: 10 },
  card: { backgroundColor: Colors.bgCard, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOffset: {width:0, height:2}, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  cardHeader: { marginBottom: 16 },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  cardTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: "800" },
  cardSubtitle: { color: Colors.textMuted, fontSize: 11, marginTop: 2 },

  tabContainer: { flexDirection: 'row', marginBottom: 16 },
  tabChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, marginRight: 8, backgroundColor: Colors.bgSubtle, borderWidth: 1, borderColor: Colors.border },
  tabChipActive: { backgroundColor: Colors.dark, borderColor: Colors.dark },
  tabText: { color: Colors.textSecondary, fontSize: 12, fontWeight: '700' },
  tabTextActive: { color: '#FFF' },

  listContainer: { gap: 12 },
  approvalRow: { flexDirection: 'row', padding: 14, borderRadius: 16, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border },
  approvalIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  approvalMain: { flex: 1 },
  approvalTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  employeeName: { color: Colors.primary, fontWeight: '800' },
  approvalMeta: { fontSize: 11, color: Colors.textMuted, marginTop: 4, lineHeight: 16 },
  approvalActions: { flexDirection: 'row', marginTop: 12, gap: 8 },
  approveBtn: { backgroundColor: Colors.success, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  approveBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  reviewBtn: { backgroundColor: Colors.bgSubtle, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: Colors.border },
  reviewBtnText: { color: Colors.textSecondary, fontSize: 12, fontWeight: '700' },

  logViolationBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, gap: 6 },
  logViolationText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  violationFormPlaceholder: { backgroundColor: '#F8FAFC', borderRadius: 16, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: Colors.border },
  formLabel: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 6, letterSpacing: 0.5 },
  inputBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF', borderWidth: 1, borderColor: Colors.border, borderRadius: 10, paddingHorizontal: 12, height: 40, marginBottom: 12 },
  inputText: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600' },
  formRow: { flexDirection: 'row', gap: 0 },
  textArea: { backgroundColor: '#FFF', borderWidth: 1, borderColor: Colors.border, borderRadius: 10, padding: 12, height: 80, fontSize: 13, color: Colors.textPrimary, textAlignVertical: 'top' },
  suggestionBox: { marginTop: 12, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FEF3C7', borderRadius: 10, padding: 10 },
  suggestionText: { fontSize: 11, color: '#92400E', lineHeight: 16 },

  recentViolations: { gap: 10 },
  violationItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.bgSubtle },
  miniAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  vName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  vType: { fontSize: 11, color: Colors.textMuted },
  severityBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginRight: 10, minWidth: 60, alignItems: 'center', justifyContent: 'center' },
  severityText: { fontSize: 9, fontWeight: '800', textAlign: 'center' },
  vDate: { fontSize: 11, color: Colors.textPlaceholder, width: 45, textAlign: 'right' },

  outcomeItem: { backgroundColor: '#FFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: Colors.border, marginBottom: 8 },
  outcomeRowHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  outcomeName: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  outcomeType: { fontSize: 11, color: Colors.textMuted },
  statusTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  outcomeDetails: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14, paddingHorizontal: 4 },
  outcomeStat: { flex: 1 },
  outcomeLabel: { fontSize: 8, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 4 },
  outcomeVal: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  pushBtn: { backgroundColor: Colors.sidebarBg, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  pushBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  reviewBtnMini: { backgroundColor: Colors.bgSubtle, paddingVertical: 10, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  reviewBtnMiniText: { color: Colors.textSecondary, fontSize: 12, fontWeight: '700' },
  applyAllBtn: { marginTop: 16, backgroundColor: Colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: "center", paddingVertical: 14, borderRadius: 12, gap: 10 },
  applyAllText: { color: '#FFF', fontWeight: '800', fontSize: 14 },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '85%' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  sheetSub: { fontSize: 12, color: Colors.textMuted, marginTop: 4 },
  closeBtn: { padding: 4 },

  formLabel: { fontSize: 10, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 8, letterSpacing: 0.5, marginTop: 15 },
  inputBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingHorizontal: 12, height: 48, marginBottom: 15 },
  inputText: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
  formRow: { flexDirection: 'row' },
  textArea: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, padding: 12, height: 100, fontSize: 14, color: Colors.textPrimary, textAlignVertical: 'top' },
  suggestionBox: { marginTop: 15, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FEF3C7', borderRadius: 12, padding: 12 },
  suggestionText: { fontSize: 12, color: '#92400E', lineHeight: 18 },

  submitBtn: { backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginTop: 20 },
  submitBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },

  // Review Detail Styles
  reviewDetailCard: { backgroundColor: '#F8FAFC', borderRadius: 20, padding: 20, borderWidth: 1, borderColor: Colors.border },
  detailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  detailIconBox: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  detailType: { fontSize: 10, fontWeight: '800', color: Colors.primary, letterSpacing: 1 },
  detailTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginTop: 2 },
  
  detailBody: { gap: 16 },
  detailRow: { borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingBottom: 12 },
  detailLabel: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 4 },
  detailVal: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  detailValSecondary: { fontSize: 13, color: Colors.textMuted, lineHeight: 18 },
  statusBadgeSmall: { backgroundColor: Colors.warningLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  statusTextSmall: { color: Colors.warningText, fontSize: 10, fontWeight: '800' },

  reviewActionsGrid: { flexDirection: 'row', gap: 12, marginTop: 25 },

  approvedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.successLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  approvedText: { color: Colors.successText, fontSize: 13, fontWeight: '800' },

  // Inline Picker Overlay Styles
  inlinePicker: { position: 'absolute', top: 72, left: 0, right: 0, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: Colors.border, padding: 4, zIndex: 1000, elevation: 10, shadowColor: '#000', shadowOffset: {width: 0, height: 8}, shadowOpacity: 0.15, shadowRadius: 12 },
  inlineOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F4F8' },
  inlineOptionText: { fontSize: 14, color: Colors.textSecondary },
  inlineOptionActive: { color: Colors.primary, fontWeight: '800' },
});
