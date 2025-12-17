# Back Office POC Prompt (Web App) — Paste into Cursor AI

You are building a **mock Back Office web application** (POC) for a **Loan Platform**. This app is **web-only**, **read-heavy**, and used to **monitor loan applications, user profiles, and audit logs**, with an additional **basic manual KYC review** capability.

This is a **POC for BD + internal stakeholders** (no real integrations). Use a **mock API** and **local persistence** to demonstrate the workflow.

---

## Tech Constraints
- Build with **React + TypeScript**
- Use **React Router**
- Use **localStorage** for persistence (POC only)
- Use a mock service layer: `src/services/mockApi.ts` with `setTimeout` delays + deterministic fake data
- UI should be clean and simple (table list + details pages)
- Add a **Demo Controls** page to simulate:
  - Loan status changes coming from downstream loan system
  - KYC status changes
  - Audit log event generation
- No authentication integration required, but add a basic “Back Office Login” screen (mock) to show role-based access concept.

---

## Must Keep These Module Names (use exactly in code comments and doc sections)
- Dashboard
- Loan Applications Monitoring
- User Profiles
- Manual KYC Review
- Audit Logs
- Integration Monitoring
- Reporting
- Admin & Access Control
- Demo Controls

---

## Core Concepts / Scope
### Source of Truth
Assume the **actual loan processing is handled by another system**. This Back Office:
- shows the **latest state** of each application
- shows **audit logs** for each status/field change
- allows **basic manual KYC review** (Approve / Reject / Request Re-upload)
- does **not** approve/reject loans

---

# Pages / Routes (Information Architecture)
- `/login` → Back Office Login (mock)
- `/` → Dashboard
- `/applications` → Loan Applications list
- `/applications/:id` → Application details + timeline + audit
- `/users` → User list
- `/users/:id` → User profile + linked applications + KYC status
- `/kyc` → Manual KYC queue
- `/kyc/:userId` → KYC review detail (documents + decision)
- `/audit` → Audit logs (global search)
- `/integration` → Integration monitoring (sync status, last callback time, errors)
- `/reports` → Export views (CSV download from filtered table)
- `/admin` → Roles & access (mock RBAC + access logs)
- `/demo` → Demo Controls

Guard all routes except `/login`.

---

# Data Models (TypeScript Interfaces)
Create in `src/types.ts`:

## LoanApplication
- id
- userId
- createdAt
- updatedAt
- status: `Draft | Submitted | Review | Approved | Rejected | Cancelled | Signed | Disbursed`
- externalLoanRefId (string)
- loanRequest: { downpayment, tenorMonths, amount? }
- financialInfo: { monthlyIncome, employmentDetail, yearsOfWork }
- location?: { lat, lng, capturedAt }
- flags?: string[] (e.g. `["MISSING_DOC", "KYC_PENDING"]`)

## UserProfile
- id
- name
- emailOrPhone
- createdAt
- kycStatus: `NotSubmitted | Submitted | UnderReview | Approved | Rejected`
- kycLastUpdatedAt
- notes?: string
- riskTags?: string[]

## DocumentItem (for KYC)
- id
- userId
- type: `ID | SELFIE | ADDRESS_PROOF | INCOME_PROOF | HOME_REG | MARRIAGE_CERT | GUARANTOR_DOC`
- filename
- size
- mimeType
- version
- uploadedAt
- status: `Pending | Verified | Rejected`
- reviewerNote?: string

## AuditEvent
- id
- entityType: `LoanApplication | UserProfile | DocumentItem | System`
- entityId
- eventType: `STATUS_CHANGE | FIELD_CHANGE | DOCUMENT_UPLOADED | KYC_DECISION | SYNC_EVENT | ERROR`
- previousValue?: string
- newValue?: string
- fieldName?: string
- actorType: `system | backoffice_user | user | external_system`
- actorId?: string
- sourceSystem: `mobileApp | backOffice | middleware | loanEngineMock | kycMock`
- timestamp
- metadata?: Record<string, any>

## IntegrationStatus
- lastSyncAt
- lastCallbackAt
- successRate (0–100)
- errorCount
- lastError?: string

---

# Mock API Requirements (`src/services/mockApi.ts`)
Implement async functions (all persist to localStorage):
- `login(username, password)` (accept any non-empty; return mock role)
- `getDashboardStats()`
- `listLoanApplications(filters)`
- `getLoanApplicationById(id)`
- `listUsers(filters)`
- `getUserById(id)`
- `listKycQueue(filters)` (users where kycStatus = Submitted/UnderReview)
- `getKycDocuments(userId)`
- `updateDocumentStatus(docId, status, note)`
- `submitKycDecision(userId, decision, reason, note)`
- `listAuditEvents(filters)`
- `getAuditEventsForEntity(entityType, entityId)`
- `getIntegrationStatus()`
- `exportCsv(data)` (client-side CSV generation)
- `demo_setLoanStatus(appId, status)`
- `demo_setKycStatus(userId, status)`
- `demo_emitAuditEvent(event)`
- `demo_resetAllData()`

All write operations MUST create an `AuditEvent`.

---

# Module Requirements

## 1) Dashboard
### UI
- Cards:
  - Total applications
  - Applications in Review
  - Approved today
  - Rejected today
  - KYC pending count
  - Integration health (success rate, last callback)
- “Recent Activity” list (latest 10 audit events)

### Acceptance Criteria
- Dashboard loads from mock API
- Clicking a card filters and navigates to Applications/KYC list

---

## 2) Loan Applications Monitoring
### Applications List
- Table columns:
  - Application ID
  - User ID / Name
  - Status
  - Updated At
  - External Ref ID
  - Flags
- Filters:
  - status
  - date range (created/updated)
  - userId
  - externalRefId

### Application Detail Page
- Summary section:
  - latest status
  - external ref id
  - createdAt / updatedAt
- Read-only sections:
  - loan request
  - financial info
  - location (if exists)
- Timeline / audit tab:
  - status changes
  - field changes
  - system sync events
- “Linked User” button to navigate to user profile

### Acceptance Criteria
- Filtering works
- Detail page shows latest state and audit history
- No loan approval actions exist here (read-only)

---

## 3) User Profiles
### User List
- Table columns:
  - User ID
  - Name
  - Email/Phone
  - KYC Status
  - Last Updated
- Search:
  - by name
  - by email/phone
  - by userId

### User Detail
- Profile summary
- KYC status badge
- Linked applications list (clickable)
- Notes field (optional internal notes; changes create audit event)

### Acceptance Criteria
- User profile links correctly to applications
- KYC status visible clearly

---

## 4) Manual KYC Review
### KYC Queue
- List users in `Submitted` or `UnderReview`
- Filters:
  - status
  - submission date
- Sort by oldest first (SLA-friendly)

### KYC Review Detail
- Show user profile + KYC submission info
- Show documents list with preview placeholders (for POC can show filename + “Preview” modal with dummy image/text)
- Actions:
  - Mark each document Verified/Rejected + note
  - Final KYC decision:
    - Approve
    - Reject (requires reason)
    - Request Re-upload (sets status = Rejected or Submitted depending on your preferred model; document statuses reset to Pending)
- All actions write audit events

### Acceptance Criteria
- Reviewer can complete a KYC decision
- KYC status updates and reflected in user profile
- Audit logs capture who/when/what

---

## 5) Audit Logs
### Global Audit Page
- Table columns:
  - timestamp
  - entityType
  - entityId
  - eventType
  - actorType
  - sourceSystem
  - summary (e.g. “STATUS_CHANGE: Review → Approved”)
- Filters:
  - entityType
  - entityId
  - eventType
  - date range
  - actorType
  - sourceSystem
- Click row → audit event detail modal

### Acceptance Criteria
- Filters work
- Audit event detail shows full metadata

---

## 6) Integration Monitoring
### Page Content
- Last sync time
- Last callback time
- Success rate
- Error count
- Last error message
- Recent integration events (from audit logs with eventType = SYNC_EVENT / ERROR)

### Acceptance Criteria
- Shows integration “health” in simple language for BD

---

## 7) Reporting
### Page Content
- “Export Applications CSV”
  - export current filtered list
- “Export Audit Logs CSV”
  - export current filtered audit logs

### Acceptance Criteria
- CSV downloads work (client-side)

---

## 8) Admin & Access Control (Mock)
### Concepts
- Roles:
  - Viewer (read-only)
  - KYC Reviewer (can do KYC actions)
  - Admin (can access demo reset)
- Enforce via route guard + UI action guard

### Page Content
- Show current user role
- Toggle role (POC only) OR set role at login
- Access log list (login events)

### Acceptance Criteria
- Viewer cannot approve/reject KYC
- Reviewer can
- Admin can reset demo data

---

## 9) Demo Controls (Mandatory)
### Page Content
- Seed data button (create 20 users + 30 applications + docs)
- Simulate downstream updates:
  - change loan status (Review/Approved/Rejected/etc.)
  - change external ref id
  - create “callback received” events
- Simulate KYC outcomes:
  - set user KYC status
  - generate document upload event
- Reset all data

### Acceptance Criteria
- BD can demo full monitoring & KYC flows without backend
- Every simulated change produces audit events

---

# UX Notes (Keep Simple)
- Use a left sidebar navigation
- Use tables for list pages
- Use tabs on detail pages: “Summary”, “Audit Timeline”, “Linked Entities”
- Keep text very readable for non-technical stakeholders

---

# Definition of Done (POC)
- App runs locally and is demo-ready
- Dashboard → Applications → Detail → Audit timeline works
- Users → KYC queue → KYC review decision works
- Audit Logs searchable
- Demo Controls can simulate end-to-end updates
- All state persists in localStorage and survives refresh

