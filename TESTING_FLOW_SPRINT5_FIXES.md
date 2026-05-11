# Sprint 5 — Performance Management Gap Fixes
## Test Flow Guide (New Accounts)

> **Before you start:** Run `supabase_migration_sprint5_fixes.sql` in the Supabase SQL Editor, then restart the backend (`npm run start:dev`).

---

## Prerequisites

### Environment
| Item | Value |
|---|---|
| Frontend | `http://localhost:3000` |
| Backend | `http://localhost:5000` |
| Swagger | `http://localhost:5000/api/docs` |
| Company | 3 (default test company) |

### Test Accounts (Company 3)
| Role | Login | Password |
|---|---|---|
| System Admin | `afdmandrei.systemadmin` | `andrei123` |
| HR Officer | `rickgrimes` | `password123` |
| Manager | `cheenamarilenejaring@gmail.com` | `password123` |
| Employee | `ludovicastorti` | `password123` |

---

## What Was Fixed

| # | Gap | What was added |
|---|---|---|
| 1 | Employee year-end self-assessment missing | New form with per-goal checkboxes + self-comments |
| 2 | Promotion candidate identification missing | HR panel with auto-eligible list + Tag button |
| 3 | HR mid-year reminder / flag missing | Pending Submissions card + Send Reminders modal |
| 4 | PIP termination → Offboarding touchpoint missing | Terminate PIP modal + `account_status = Offboarding` |
| 5 | HR role/feature access UI missing | (Backend role guards confirmed; UI panel is backlog — noted) |

---

## Test Flow

---

### PHASE 0 — DB Migration (one-time setup)

1. Go to **Supabase dashboard → SQL Editor**
2. Open and run `supabase_migration_sprint5_fixes.sql`
3. Confirm all 5 statements succeed with no errors
4. Restart backend: `npm run start:dev`

**Expected:** No errors. Tables `performance_self_assessments` created. New columns on `user_profile` and `performance_pip` exist.

---

### PHASE 1 — System Admin: Enable Module & Configure Cycle

1. Log in as **System Admin** (`afdmandrei.systemadmin` / `andrei123`)
2. Go to **Performance Settings**
3. Confirm the Performance module toggle is **ON** for Company 3
4. Confirm a **Likert scale** (1–5) is configured with labels:
   - 2 or below → Below Expectations
   - 3 → Meets Expectations
   - 4 → Above Average
   - 5 → Excellent
5. Confirm an **Active Cycle** exists (year 2026). If not — create one.
6. Confirm **PIP max attempts = 2** is set
7. Confirm at least one **Violation Rule** and one **Bonus Rule** exist

**Expected:** Settings page loads; all config persists on refresh.

---

### PHASE 2 — Manager: Assign Goals to Employee

1. Log in as **Manager** (`cheenamarilenejaring@gmail.com` / `password123`)
2. Go to **Performance → Goal Setting**
3. Click **Assign Goals** for `ludovicastorti`
4. Add at least **3 goals** across different BSC categories (Finance, Operations, Learning)
5. Set KPI, target, and deadline for each
6. Save — employee should be notified

**Expected:** Goals appear in the Manager's team list with status `PENDING`.

---

### PHASE 3 — Employee: Submit Goal Setting Form

1. Log in as **Employee** (`ludovicastorti` / `password123`)
2. Go to **Performance**
3. Confirm the **3 goals** from Phase 2 appear in the goal list
4. Click **Propose / Submit Goals**
5. Submit the form

**Expected:**
- Goals visible under each BSC category
- Form submits successfully
- Stepper shows Goal Setting as active

---

### PHASE 4 — Manager → HR: 2-Step Goal Approval

1. Log in as **Manager**
2. Go to **Performance → Approvals**
3. Find the employee's goal submission → Click **Approve & Sign**

**Expected:** Status changes to `Manager Approved`. HR Officer notified.

1. Log in as **HR Officer** (`rickgrimes` / `password123`)
2. Go to **Performance → Approval Inbox**
3. Find the goal submission → Click **Co-sign**

**Expected:** Status changes to `Approved`. Employee notified.

---

### PHASE 5 — Manager: Conduct Mid-Year Review

1. Log in as **Manager**
2. Go to **Performance → Mid-Year Reviews**
3. Find `ludovicastorti` → Click **Start Review**
4. Assess progress per goal, add course correction notes
5. Submit the review

**Expected:** Employee receives mid-year result notification.

---

### PHASE 6 — HR: Send Reminder to Pending Submissions *(New Feature)*

1. Log in as **HR Officer**
2. Go to **Performance** — scroll to **Pending Submissions** card
3. The card lists employees who haven't submitted for the current stage
4. Click **Send Reminders** (top-right of card)
5. In the modal — all pending employees are pre-selected
6. Deselect any you don't want to remind, then click **Send to N employee(s)**

**Expected:**
- Toast: `"Reminders sent to N employee(s)"`
- Activity log records the reminder action (visible in System Admin audit log)

> To also test individual reminders: click the **Send Reminder** link next to a single employee row.

---

### PHASE 7 — Employee: Acknowledge Mid-Year Review

1. Log in as **Employee**
2. Go to **Performance**
3. Click **View Review** on the mid-year result notification card
4. Read manager feedback → click **Acknowledge Review**

**Expected:**
- Stepper advances to **Year-End Review** step
- A new **"Year-End Self-Assessment Ready"** card appears (highlighted in blue)

---

### PHASE 8 — Employee: Submit Year-End Self-Assessment *(New Feature)*

1. Still logged in as **Employee**
2. On the Performance page, click **Start Assessment** on the Year-End Self-Assessment card
3. A modal opens showing all 3 goals as a checklist
4. Check the box on goals you completed ✓
5. Add self-notes on each goal (optional)
6. Fill in the **Overall Self-Comments** textarea
7. Click **Submit Self-Assessment**

**Expected:**
- Toast: `"Year-end self-assessment submitted"`
- Card changes to: **"Year-End Self-Assessment Submitted"** (green)
- Stepper shows Year-End step as complete
- Reloading the page preserves the submitted state

**Verify via Swagger:** `GET /performance/evaluations/self-assessment/my` with Employee JWT returns the submitted record with `status: "SUBMITTED"`.

---

### PHASE 9 — Manager: Year-End Evaluation

1. Log in as **Manager**
2. Go to **Performance → Year-End Evaluations**
3. Find `ludovicastorti` — their self-assessment is now available for reference
4. Fill in the Likert rating (1–5) for each goal
5. Add overall comments
6. Click **Sign Off**

**Expected:** Evaluation status → `Manager Signed`. HR notified for final approval.

---

### PHASE 10 — HR: Approve Year-End + Identify Promotion Candidates *(New Feature)*

1. Log in as **HR Officer**
2. Go to **Performance → Approval Inbox**
3. Find the year-end evaluation → Click **Approve**

**Expected:** Employee notified of final rating.

4. Scroll down to the **Promotion Candidates** card
5. If the employee rated **4 or 5**, they appear in this list automatically
6. Click **Tag Candidate** next to `ludovicastorti`

**Expected:**
- Button changes to a green **"Tagged"** pill
- Toast: `"Employee tagged as promotion candidate"`
- `user_profile.promotion_tagged = true` in Supabase

**Verify in Supabase:** 
```sql
SELECT first_name, last_name, promotion_tagged, promotion_tagged_at 
FROM user_profile WHERE user_id = '<ludovicastorti user_id>';
```

---

### PHASE 11 — HR: Trigger PIP for Failed Employee

> For this phase, use a second employee who rated 2 or below (or temporarily update a rating in Supabase to test the PIP flow).

1. Log in as **HR Officer**
2. Go to **Performance**
3. Find the failed employee in the Year-End results
4. Click **Initiate PIP**

**Expected:** Manager notified. PIP record created with `attempt_number = 1`.

---

### PHASE 12 — Manager: Create PIP Goals & Employee: Submit Update

1. Log in as **Manager**
2. Go to **Performance → PIPs**
3. Add PIP goals and timeline for the employee
4. Approve and notify employee

1. Log in as **Employee** (failed employee)
2. Go to **Performance → PIP**
3. Submit a progress update

1. Log in as **Manager** → Review the update (pass or fail)

**If failed:** Manager recommends termination → marks PIP as failed (attempt 1 of 2). Repeat for 2nd PIP attempt.

---

### PHASE 13 — HR: Process Termination After 2nd PIP Failure *(New Feature)*

> Only available after a PIP record has been approved by HR (status = `Approved`).

1. Log in as **HR Officer**
2. Go to **Performance** — scroll to the **PIP Failure Terminations** card (red border, only visible when applicable)
3. Find the employee — click **Process Termination**
4. In the modal:
   - Confirm the employee name shown
   - Enter termination reason: `"Failed 2nd PIP — continued underperformance"`
   - Click **Confirm Termination**

**Expected:**
- Toast: `"Termination processed — [Name] moved to Offboarding"`
- `performance_pip.pip_status = 'Failed'` + `terminated_at` populated
- `user_profile.account_status = 'Offboarding'` + `offboarding_triggered_at` populated
- `offboarding_reason = 'PIP_FAILURE'`

**Verify in Supabase:**
```sql
SELECT account_status, offboarding_triggered_at, offboarding_reason 
FROM user_profile WHERE user_id = '<failed employee user_id>';
```

**This is the Offboarding touchpoint.** The Offboarding module should pick up any employee with `account_status = 'Offboarding'` and `offboarding_reason = 'PIP_FAILURE'`.

---

### PHASE 14 — HR: Trigger C&B Update

1. Log in as **HR Officer**
2. Go to **Performance** → scroll to **C&B Outcome Processing**
3. Review bonus and merit rows for eligible employees
4. Click **Push to Payroll** on individual rows, or **Apply All to Salary Records**

**Expected:**
- Toast confirming the push
- Payroll/salary records updated in C&B module

---

## API Endpoints Added — Quick Swagger Test Reference

Login first via `POST /login` to get a Bearer token, then use it in the Swagger **Authorize** button.

| Endpoint | Method | Role | What to test |
|---|---|---|---|
| `/performance/evaluations/self-assessment` | POST | Employee | Submit self-assessment |
| `/performance/evaluations/self-assessment/my` | GET | Employee | Fetch submitted self-assessment |
| `/performance/hr/promotion-candidates` | GET | HR | List eligible candidates |
| `/performance/hr/promotion-candidates/:user_id/tag` | PATCH | HR | Tag one candidate |
| `/performance/hr/pending-submissions` | GET | HR | List employees with no submission |
| `/performance/hr/reminders` | POST | HR | Send reminder to list of user_ids |
| `/performance/pip/:id/terminate` | PATCH | HR | Terminate PIP + trigger offboarding |

---

## Regression Checklist

After testing all new features, confirm these existing flows still work:

- [ ] System Admin can enable/disable module
- [ ] Manager can assign and approve goals
- [ ] Employee can propose goals and view them
- [ ] 2-step approval (Manager → HR) works for goal setting
- [ ] Mid-year review submits and employee can view feedback
- [ ] Year-end Likert rating and sign-off works
- [ ] C&B sync (bonus + merit push) works
- [ ] Violation logging and auto-disciplinary rules apply
- [ ] Activity log shows all actions in System Admin view

---

## Known Limitations (Backlog)

| Item | Status |
|---|---|
| HR role/feature access UI settings panel | Not built — role guards enforced at API level only |
| Email notifications for reminders | Backend logs the action; actual email delivery depends on mail config |
| Offboarding module auto-pickup | Depends on Offboarding sprint implementation reading `account_status = 'Offboarding'` |
