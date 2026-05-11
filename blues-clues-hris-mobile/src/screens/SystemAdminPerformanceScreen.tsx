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
   Switch,
   Modal,
   Alert,
} from "react-native";
import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { Header } from "../components/Header";
import { GradientHero } from "../components/GradientHero";
import { Colors } from "../constants/colors";
import { UserSession } from "../services/auth";

interface PerformanceRule {
   id: string;
   condition: string;
   action: string;
   color: string;
}

const MOCK_RULES: PerformanceRule[] = [
   { id: "1", condition: "IF 3 Medium violations in 90 days", action: "Warning", color: "#FEF3C7" },
   { id: "2", condition: "IF 3 High violations in 180 days", action: "Suspension (5 days)", color: "#FFEDD5" },
   { id: "3", condition: "IF 1 Critical violation", action: "Immediate Escalation", color: "#FEE2E2" },
   { id: "4", condition: "IF Active High violation", action: "Disqualify Bonus", color: "#F5F3FF" },
   { id: "5", condition: "IF 2 PIPs Failed", action: "Termination (Offboarding)", color: "#F1F5F9" },
];

export const SystemAdminPerformanceScreen = ({ route, navigation }: any) => {
   const session: UserSession = route.params.session;
   const { width } = useWindowDimensions();
   const isMobile = width < 900;

   // State for toggles
   const [moduleActive, setModuleActive] = useState(true);
   const [selfProposed, setSelfProposed] = useState(true);
   const [autoBonuses, setAutoBonuses] = useState(true);
   const [industryKPIs, setIndustryKPIs] = useState(false);

   const [ratings, setRatings] = useState([
      "Below Expectations",
      "Below Expectations",
      "Meets Expectations",
      "Above Average",
      "Excellent"
   ]);

   // State for cycle dates
   const [cycleDates, setCycleDates] = useState({
      goalStart: "01/15/2026",
      goalEnd: "02/28/2026",
      midYear: "06/30/2026",
      yearEnd: "12/15/2026"
   });
   const [activeDateField, setActiveDateField] = useState<keyof typeof cycleDates | null>(null);
   const [pipMax, setPipMax] = useState("2");
   const [pipDuration, setPipDuration] = useState("60");
   const [pipAction, setPipAction] = useState("Escalate to Termination (connects to Offboarding)");

   // Calendar navigation state
   const [viewDate, setViewDate] = useState(new Date(2026, 0, 1)); // Default to Jan 2026

   const [isSaving, setIsSaving] = useState(false);

   const handleSaveAllSettings = () => {
      setIsSaving(true);
      // Simulate API call
      setTimeout(() => {
         setIsSaving(false);
         Alert.alert(
            "Settings Saved",
            "Performance cycle dates and rule configurations have been successfully updated.",
            [{ text: "OK" }]
         );
      }, 1500);
   };

   const changeMonth = (offset: number) => {
      const newDate = new Date(viewDate);
      newDate.setMonth(newDate.getMonth() + offset);
      setViewDate(newDate);
   };

   // State for Rules
   const [rules, setRules] = useState<PerformanceRule[]>(MOCK_RULES);

   const handleAddRule = () => {
      setRuleForm({ id: "", condition: "", action: "", color: "#FEF3C7" });
      setShowRuleModal(true);
   };

   const handleEditRule = (rule: any) => {
      setRuleForm(rule);
      setShowRuleModal(true);
   };

   const [showRuleModal, setShowRuleModal] = useState(false);
   const [ruleForm, setRuleForm] = useState({
      id: "",
      condition: "",
      action: "",
      color: "#FEF3C7"
   });

   const handleSaveRule = () => {
      if (!ruleForm.condition || !ruleForm.action) {
         Alert.alert("Required", "Please fill in both the condition and the action.");
         return;
      }

      if (ruleForm.id) {
         setRules(prev => prev.map(r => r.id === ruleForm.id ? ruleForm : r));
      } else {
         const newRule: PerformanceRule = {
            ...ruleForm,
            id: Date.now().toString()
         };
         setRules(prev => [newRule, ...prev]);
      }
      setShowRuleModal(false);
   };

   return (
      <SafeAreaView style={styles.safe}>
         <StatusBar barStyle="dark-content" />
         <View style={styles.rootRow}>
            {!isMobile && (
               <Sidebar
                  role="system_admin"
                  userName={session.name}
                  email={session.email}
                  activeScreen="Performance"
                  navigation={navigation}
               />
            )}

            <View style={styles.mainCol}>
               {isMobile ? (
                  <MobileRoleMenu
                     role="system_admin"
                     userName={session.name}
                     email={session.email}
                     activeScreen="Performance Settings"
                     navigation={navigation}
                  />
               ) : (
                  <Header role="system_admin" userName={session.name} />
               )}

               <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                  {/* 1. Header / Hero */}
                  <GradientHero style={styles.hero}>
                     <View style={styles.heroLayout}>
                        <View style={styles.heroLeft}>
                           <Text style={styles.heroEyebrow}>PERFORMANCE SETTINGS</Text>
                           <Text style={styles.heroTitle}>Performance Module Configuration</Text>
                           <Text style={styles.heroSub}>
                              Configure cycles, rating scales, PIP limits, and rule-based disciplinary logic. Changes apply to all employees in the next cycle.
                           </Text>
                        </View>
                        <View style={styles.statusBadgeCard}>
                           <Text style={styles.statusLabel}>MODULE STATUS</Text>
                           <View style={styles.activeRow}>
                              <View style={styles.activeDot} />
                              <Text style={styles.activeText}>ACTIVE</Text>
                           </View>
                           <Text style={styles.statusSub}>FY2026 Cycle Running</Text>
                        </View>
                     </View>
                  </GradientHero>

                  {/* 2. Performance Cycle Section */}
                  <View style={styles.card}>
                     <View>
                        <Text style={styles.sectionTitle}>Performance Cycle</Text>
                        <Text style={styles.sectionSub}>Enable/disable the module and define key cycle dates</Text>
                     </View>
                     <View style={styles.titleDivider} />

                     <View style={styles.toggleRow}>
                        <View style={{ flex: 1 }}>
                           <Text style={styles.toggleLabel}>Performance Management Module</Text>
                           <Text style={styles.toggleSub}>Turn the entire performance cycle on or off system-wide</Text>
                        </View>
                        <Switch value={moduleActive} onValueChange={setModuleActive} trackColor={{ true: Colors.primary }} />
                     </View>

                     <View style={styles.toggleRow}>
                        <View style={{ flex: 1 }}>
                           <Text style={styles.toggleLabel}>Self-Proposed Goals</Text>
                           <Text style={styles.toggleSub}>Allow employees to draft goals for manager review</Text>
                        </View>
                        <Switch value={selfProposed} onValueChange={setSelfProposed} trackColor={{ true: Colors.primary }} />
                     </View>

                     <View style={styles.toggleRow}>
                        <View style={{ flex: 1 }}>
                           <Text style={styles.toggleLabel}>Auto-computed Bonuses</Text>
                           <Text style={styles.toggleSub}>Use rule engine to calculate performance bonuses</Text>
                        </View>
                        <Switch value={autoBonuses} onValueChange={setAutoBonuses} trackColor={{ true: Colors.primary }} />
                     </View>

                     <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
                        <View style={{ flex: 1 }}>
                           <Text style={styles.toggleLabel}>Industry KPI Suggestions</Text>
                           <Text style={styles.toggleSub}>(Optional) Enable KPI search integration — mid-low priority</Text>
                        </View>
                        <Switch value={industryKPIs} onValueChange={setIndustryKPIs} trackColor={{ true: Colors.primary }} />
                     </View>

                     <View style={styles.divider} />

                     <Text style={styles.groupHeader}>CYCLE DATES — FY 2026</Text>
                     <View style={styles.dateGrid}>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>GOAL SETTING START</Text>
                           <Pressable style={styles.inputBox} onPress={() => setActiveDateField("goalStart")}>
                              <Text style={styles.inputText}>{cycleDates.goalStart}</Text>
                              <Feather name="calendar" size={14} color={Colors.textMuted} />
                           </Pressable>
                        </View>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>GOAL SETTING END</Text>
                           <Pressable style={styles.inputBox} onPress={() => setActiveDateField("goalEnd")}>
                              <Text style={styles.inputText}>{cycleDates.goalEnd}</Text>
                              <Feather name="calendar" size={14} color={Colors.textMuted} />
                           </Pressable>
                        </View>
                     </View>

                     <View style={styles.dateGrid}>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>MID-YEAR REVIEW</Text>
                           <Pressable style={styles.inputBox} onPress={() => setActiveDateField("midYear")}>
                              <Text style={styles.inputText}>{cycleDates.midYear}</Text>
                              <Feather name="calendar" size={14} color={Colors.textMuted} />
                           </Pressable>
                        </View>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>YEAR-END REVIEW</Text>
                           <Pressable style={styles.inputBox} onPress={() => setActiveDateField("yearEnd")}>
                              <Text style={styles.inputText}>{cycleDates.yearEnd}</Text>
                              <Feather name="calendar" size={14} color={Colors.textMuted} />
                           </Pressable>
                        </View>
                     </View>
                  </View>

                  {/* 3. Rating Scale */}
                  <View style={styles.card}>
                     <View>
                        <Text style={styles.sectionTitle}>Rating Scale</Text>
                        <Text style={styles.sectionSub}>Likert 1–5 (fixed) — labels configurable</Text>
                     </View>
                     <View style={styles.titleDivider} />

                     <View style={styles.ratingList}>
                        {ratings.map((label, i) => (
                           <View key={i} style={styles.ratingRow}>
                              <View style={[styles.ratingIndex, { backgroundColor: getRatingColor(i + 1) + '15' }]}>
                                 <Text style={{ color: getRatingColor(i + 1), fontWeight: '800' }}>{i + 1}</Text>
                              </View>
                              <TextInput
                                 style={styles.ratingInput}
                                 value={label}
                                 onChangeText={(text) => {
                                    const updated = [...ratings];
                                    updated[i] = text;
                                    setRatings(updated);
                                 }}
                              />
                           </View>
                        ))}
                     </View>
                  </View>

                  {/* 4. PIP Configuration */}
                  <View style={styles.card}>
                     <View>
                        <Text style={styles.sectionTitle}>PIP Configuration</Text>
                        <Text style={styles.sectionSub}>Performance Improvement Plan limits</Text>
                     </View>
                     <View style={styles.titleDivider} />

                     <View style={styles.dateGrid}>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>MAX PIPS PER EMPLOYEE / YEAR</Text>
                           <TextInput
                              style={styles.inputBox}
                              value={pipMax}
                              onChangeText={setPipMax}
                              keyboardType="numeric"
                           />
                        </View>
                        <View style={styles.dateInput}>
                           <Text style={styles.inputLabel}>DEFAULT PIP DURATION (DAYS)</Text>
                           <TextInput
                              style={styles.inputBox}
                              value={pipDuration}
                              onChangeText={setPipDuration}
                              keyboardType="numeric"
                           />
                        </View>
                     </View>

                     <Text style={styles.inputLabel}>AFTER 2 FAILED PIPS — ACTION</Text>
                     <TextInput
                        style={styles.inputBox}
                        value={pipAction}
                        onChangeText={setPipAction}
                     />
                  </View>

                  {/* 5. Violation Rule Builder */}
                  <View style={styles.card}>
                     <View style={styles.cardHeaderRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                           <Text style={styles.sectionTitle}>Violation Rule Builder</Text>
                           <Text style={styles.sectionSub}>Define disciplinary thresholds — executed by the rule engine</Text>
                        </View>
                        <Pressable style={styles.addRuleBtn} onPress={handleAddRule}>
                           <Ionicons name="add" size={14} color="#FFF" />
                           <Text style={styles.addRuleText}>Add Rule</Text>
                        </Pressable>
                     </View>
                     <View style={styles.titleDivider} />

                     <View style={styles.ruleList}>
                        {rules.map((rule) => (
                           <View key={rule.id} style={styles.ruleBox}>
                              <View style={styles.ruleMain}>
                                 <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <Text style={styles.ruleCondition}>{rule.condition}</Text>
                                    <Text style={styles.ruleArrow}>→</Text>
                                    <View style={[styles.actionTag, { backgroundColor: rule.color }]}>
                                       <Text style={[styles.actionText, { color: getActionTextColor(rule.action) }]}>
                                          {rule.action}
                                       </Text>
                                    </View>
                                 </View>
                                 <Pressable style={styles.editBtn} onPress={() => handleEditRule(rule)}>
                                    <Feather name="edit-2" size={18} color="#94A3B8" />
                                 </Pressable>
                              </View>
                           </View>
                        ))}
                     </View>
                  </View>

                  {/* 6. Bonus & Merit Formulas */}
                  <View style={[styles.card, { marginBottom: 40 }]}>
                     <View>
                        <Text style={styles.sectionTitle}>Bonus & Merit Formulas</Text>
                        <Text style={styles.sectionSub}>Parameter-based computation tied to rating</Text>
                     </View>
                     <View style={styles.titleDivider} />

                     <View style={styles.formulaTable}>
                        <View style={styles.tableHeader}>
                           <Text style={[styles.tableLabel, { width: 50 }]}>RATING</Text>
                           <Text style={[styles.tableLabel, { flex: 1 }]}>BONUS %</Text>
                           <Text style={[styles.tableLabel, { flex: 1 }]}>MERIT</Text>
                           <Text style={[styles.tableLabel, { width: 60, textAlign: 'center' }]}>PROMO</Text>
                        </View>

                        <FormulaRow rating="1–2" bonus="0%" merit="0%" promo={false} />
                        <FormulaRow rating="3" bonus="5%" merit="3%" promo={false} />
                        <FormulaRow rating="4" bonus="10%" merit="6%" promo={true} />
                        <FormulaRow rating="5" bonus="15%" merit="10%" promo={true} />

                        <View style={styles.integrationBox}>
                           <Text style={styles.integrationText}>
                              <Text style={{ fontWeight: '800' }}>INTEGRATION:</Text> Approved outcomes auto-propagate to the <Text style={{ color: Colors.primary, fontWeight: '700' }}>Compensation & Benefits</Text> module. Bonuses reflect on next payslip; merit increases update salary baseline.
                           </Text>
                        </View>
                     </View>

                     <Pressable
                        style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
                        onPress={handleSaveAllSettings}
                        disabled={isSaving}
                     >
                        <Text style={styles.saveBtnText}>
                           {isSaving ? "Synchronizing..." : "Save All Settings"}
                        </Text>
                     </Pressable>
                  </View>
               </ScrollView>
            </View>
         </View>

         {/* Dynamic Calendar Modal */}
         <Modal visible={!!activeDateField} transparent animationType="fade">
            <View style={styles.modalOverlay}>
               <Pressable style={styles.backdrop} onPress={() => setActiveDateField(null)} />
               <View style={styles.calendarSheet}>
                  <View style={styles.calendarHeader}>
                     <View>
                        <Text style={styles.calendarMonth}>
                           {viewDate.toLocaleString('default', { month: 'long' })} {viewDate.getFullYear()}
                        </Text>
                        <Text style={styles.calendarSub}>Select cycle milestone</Text>
                     </View>
                     <View style={{ flexDirection: 'row', gap: 15 }}>
                        <Pressable onPress={() => changeMonth(-1)}>
                           <Feather name="chevron-left" size={24} color={Colors.primary} />
                        </Pressable>
                        <Pressable onPress={() => changeMonth(1)}>
                           <Feather name="chevron-right" size={24} color={Colors.primary} />
                        </Pressable>
                        <Pressable onPress={() => setActiveDateField(null)} style={{ marginLeft: 5 }}>
                           <Ionicons name="close-circle" size={24} color={Colors.textMuted} />
                        </Pressable>
                     </View>
                  </View>

                  <View style={styles.daysRow}>
                     {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <Text key={i} style={styles.dayLabel}>{d}</Text>
                     ))}
                  </View>

                  <View style={styles.daysGrid}>
                     {(() => {
                        const year = viewDate.getFullYear();
                        const month = viewDate.getMonth();
                        const firstDay = new Date(year, month, 1).getDay();
                        const daysInMonth = new Date(year, month + 1, 0).getDate();

                        const cells = [];
                        for (let i = 0; i < firstDay; i++) {
                           cells.push(<View key={`empty-${i}`} style={styles.dayCell} />);
                        }
                        for (let d = 1; d <= daysInMonth; d++) {
                           const dStr = d < 10 ? `0${d}` : `${d}`;
                           const mStr = (month + 1) < 10 ? `0${month + 1}` : `${month + 1}`;
                           const fullDateStr = `${mStr}/${dStr}/${year}`;
                           const isActive = activeDateField && cycleDates[activeDateField] === fullDateStr;

                           cells.push(
                              <Pressable
                                 key={`day-${d}`}
                                 style={styles.dayCell}
                                 onPress={() => {
                                    if (activeDateField) {
                                       setCycleDates(prev => ({ ...prev, [activeDateField]: fullDateStr }));
                                       setActiveDateField(null);
                                    }
                                 }}
                              >
                                 <View style={[styles.dayCircle, isActive && styles.dayCellActive]}>
                                    <Text style={[styles.dayText, isActive && { color: '#FFF' }]}>{d}</Text>
                                 </View>
                              </Pressable>
                           );
                        }
                        return cells;
                     })()}
                  </View>
               </View>
            </View>
         </Modal>

         {/* New Rule Modal */}
         <Modal visible={showRuleModal} transparent animationType="slide">
            <View style={styles.modalOverlay}>
               <View style={styles.ruleModalSheet}>
                  <View style={styles.sheetHeader}>
                     <View>
                        <Text style={styles.sheetTitle}>Create Disciplinary Rule</Text>
                        <Text style={styles.sheetSub}>Define engine-executed threshold</Text>
                     </View>
                     <Pressable onPress={() => setShowRuleModal(false)}>
                        <Ionicons name="close-circle" size={24} color={Colors.textMuted} />
                     </Pressable>
                  </View>

                  <View style={styles.modalForm}>
                     <Text style={styles.modalLabel}>CONDITION (IF...)</Text>
                     <TextInput
                        style={styles.modalInput}
                        placeholder="e.g. 3 Low violations in 90 days"
                        value={ruleForm.condition}
                        onChangeText={(t) => setRuleForm({ ...ruleForm, condition: t })}
                     />

                     <Text style={styles.modalLabel}>ACTION (OUTCOME...)</Text>
                     <TextInput
                        style={styles.modalInput}
                        placeholder="e.g. Formal Warning"
                        value={ruleForm.action}
                        onChangeText={(t) => setRuleForm({ ...ruleForm, action: t })}
                     />

                     <Text style={styles.modalLabel}>SEVERITY COLOR & CONTEXT</Text>
                     <View style={styles.colorRow}>
                        {[
                           { c: '#FEF3C7', l: 'Low' },
                           { c: '#FFEDD5', l: 'Medium' },
                           { c: '#FEE2E2', l: 'High' },
                           { c: '#F5F3FF', l: 'Policy' },
                           { c: '#F1F5F9', l: 'Minor' }
                        ].map((item) => (
                           <Pressable
                              key={item.c}
                              onPress={() => setRuleForm({ ...ruleForm, color: item.c })}
                              style={styles.colorItem}
                           >
                              <View style={[styles.colorOption, { backgroundColor: item.c }, ruleForm.color === item.c && styles.colorActive]} />
                              <Text style={[styles.colorLabel, ruleForm.color === item.c && { color: Colors.primary }]}>{item.l}</Text>
                           </Pressable>
                        ))}
                     </View>

                     <Pressable style={styles.saveRuleBtn} onPress={handleSaveRule}>
                        <Text style={styles.saveRuleText}>Initialize New Rule</Text>
                     </Pressable>
                  </View>
               </View>
            </View>
         </Modal>
      </SafeAreaView>
   );
};

function FormulaRow({ rating, bonus, merit, promo }: any) {
   return (
      <View style={styles.formulaRow}>
         <Text style={[styles.formulaRating, { width: 50 }]}>{rating}</Text>
         <Text style={[styles.formulaCell, { flex: 1 }]}>{bonus}</Text>
         <Text style={[styles.formulaCell, { flex: 1 }]}>{merit}</Text>
         <View style={{ width: 60, alignItems: 'center' }}>
            {promo ? (
               <Ionicons name="checkmark-sharp" size={16} color={Colors.success} />
            ) : (
               <Ionicons name="close-sharp" size={16} color={Colors.danger} />
            )}
         </View>
      </View>
   );
}

const getActionTextColor = (action: string) => {
   if (action.includes("Warning")) return "#92400E";
   if (action.includes("Suspension")) return "#9A3412";
   if (action.includes("Escalation")) return "#991B1B";
   if (action.includes("Bonus")) return "#5B21B6";
   return "#1E293B";
}

const getRatingColor = (i: number) => {
   if (i <= 2) return Colors.danger;
   if (i === 3) return Colors.primary;
   return Colors.success;
}

const styles = StyleSheet.create({
   safe: { flex: 1, backgroundColor: Colors.bgApp },
   rootRow: { flex: 1, flexDirection: "row" },
   mainCol: { flex: 1 },
   content: { padding: 12, gap: 12 },
   hero: { borderRadius: 20, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
   heroLayout: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
   heroLeft: { flex: 1, paddingRight: 15 },
   heroEyebrow: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontWeight: "800", letterSpacing: 1 },
   heroTitle: { color: "#FFF", fontSize: 22, fontWeight: "800", marginTop: 4 },
   heroSub: { color: "rgba(255,255,255,0.85)", fontSize: 12, lineHeight: 18, marginTop: 8 },
   statusBadgeCard: { backgroundColor: "rgba(255,255,255,0.12)", padding: 14, borderRadius: 20, alignItems: "center", minWidth: 100, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
   statusLabel: { color: "rgba(255,255,255,0.6)", fontSize: 8, fontWeight: "800" },
   activeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 4 },
   activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
   activeText: { color: Colors.success, fontSize: 16, fontWeight: "900", letterSpacing: 1 },
   statusSub: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontWeight: "600" },

   card: { backgroundColor: Colors.bgCard, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: Colors.border, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
   cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
   sectionTitle: { color: Colors.textPrimary, fontSize: 16, fontWeight: "800" },
   sectionSub: { color: Colors.textMuted, fontSize: 11, marginTop: 2, lineHeight: 16 },
   titleDivider: { height: 1, backgroundColor: Colors.border, marginVertical: 12, opacity: 0.6 },

   toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.bgSubtle },
   toggleLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
   toggleSub: { fontSize: 11, color: Colors.textMuted, marginTop: 2, lineHeight: 16 },

   divider: { height: 16 },
   groupHeader: { fontSize: 10, fontWeight: '800', color: Colors.textPlaceholder, letterSpacing: 1, marginBottom: 12, marginTop: 8 },
   dateGrid: { flexDirection: 'row', gap: 10, marginBottom: 12 },
   dateInput: { flex: 1 },
   inputLabel: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder, marginBottom: 6, letterSpacing: 0.5 },
   inputBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingHorizontal: 12, height: 44, marginBottom: 4 },
   inputText: { fontSize: 13, color: Colors.textPrimary, fontWeight: '600' },
   optionText: { fontSize: 15, color: Colors.textSecondary, fontWeight: '600' },
   optionActive: { color: Colors.primary, fontWeight: '800' },

   ratingList: { gap: 10 },
   ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
   ratingIndex: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
   ratingInput: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, backgroundColor: '#F8FAFC', paddingHorizontal: 12, fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },

   addRuleBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
   addRuleText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
   ruleList: { gap: 12 },
   ruleBox: { paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAECF0' },
   ruleMain: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
   ruleCondition: { fontSize: 13, fontWeight: '700', color: "#1E293B" },
   ruleArrow: { color: Colors.primary, fontSize: 16, fontWeight: '800', marginHorizontal: 8 },
   actionTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
   actionText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
   editBtn: { padding: 4, backgroundColor: '#F1F5F9', borderRadius: 8 },

   formulaTable: { gap: 4 },
   tableHeader: { flexDirection: 'row', paddingHorizontal: 12, marginBottom: 4 },
   tableLabel: { fontSize: 9, fontWeight: '800', color: Colors.textPlaceholder, letterSpacing: 1 },
   formulaRow: { flexDirection: 'row', alignItems: 'center', padding: 14, backgroundColor: '#F8FAFC', borderRadius: 12, borderWidth: 1, borderColor: Colors.border },
   formulaRating: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
   formulaCell: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
   integrationBox: { marginTop: 12, padding: 14, backgroundColor: Colors.primaryLight, borderRadius: 16, borderStyle: 'dashed', borderWidth: 1, borderColor: Colors.primaryBorder },
   integrationText: { fontSize: 11, color: '#312E81', lineHeight: 18 },

   saveBtn: { marginTop: 24, backgroundColor: Colors.primary, paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
   saveBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },

   // Calendar Styles
   modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
   backdrop: { ...StyleSheet.absoluteFillObject },
   calendarSheet: { backgroundColor: '#FFF', borderRadius: 32, padding: 24, width: '92%', maxWidth: 400, elevation: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
   calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
   calendarMonth: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
   calendarSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
   daysRow: { flexDirection: 'row', marginBottom: 15 },
   dayLabel: { width: '14.28%', textAlign: 'center', fontSize: 13, fontWeight: '800', color: Colors.textPlaceholder },
   daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
   dayCell: { width: '14.28%', height: 44, alignItems: 'center', justifyContent: 'center' },
   dayCircle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
   dayCellActive: { backgroundColor: Colors.primary },
   dayText: { fontSize: 14, fontWeight: '700', color: Colors.textSecondary },

   // Rule Modal Styles
   ruleModalSheet: { backgroundColor: '#FFF', borderRadius: 32, padding: 24, width: '92%', maxWidth: 450, elevation: 20 },
   sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
   sheetTitle: { fontSize: 20, fontWeight: '900', color: Colors.textPrimary },
   sheetSub: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
   modalForm: { gap: 16 },
   modalLabel: { fontSize: 10, fontWeight: '800', color: Colors.textPlaceholder, letterSpacing: 1 },
   modalInput: { height: 50, backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: Colors.border, borderRadius: 12, paddingHorizontal: 16, fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
   colorRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
   colorItem: { alignItems: 'center', gap: 6 },
   colorOption: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
   colorLabel: { fontSize: 9, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase' },
   colorActive: { borderColor: Colors.primary },
   saveRuleBtn: { backgroundColor: Colors.primary, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
   saveRuleText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
});
