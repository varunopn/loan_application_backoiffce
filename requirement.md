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
- Terms & Conditions Management
- Admin & Access Control
- Demo Controls

---

## Core Concepts / Scope
### Source of Truth
Assume the **actual loan processing is handled by another system**. This Back Office:
- shows the **latest state** of each application
- shows **audit logs** for each status/field change
- allows **basic manual KYC review** (Approve / Reject / Request Re-upload)
- manages **versioned Terms & Conditions** for mobile app consumption
- does **not** approve/reject loans

### POC Reminders
- All integrations are **mocked** (no real external APIs)
- Data stored in **localStorage** (not a real database)
- Authentication is **simplified** (username-based role assignment)
- Document previews show **placeholders** (no real file upload)
- T&C content is **plain text/markdown** (no rich editor needed)
- Focus on **demonstrating workflow** and UI, not production concerns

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
- `/terms` → Terms & Conditions list (all versions)
- `/terms/:id` → T&C detail/editor (view + edit draft)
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
- entityType: `LoanApplication | UserProfile | DocumentItem | TermsAndConditions | System`
- entityId
- eventType: `STATUS_CHANGE | FIELD_CHANGE | DOCUMENT_UPLOADED | KYC_DECISION | T&C_VERSION_CREATED | T&C_CONTENT_UPDATED | T&C_VERSION_ACTIVATED | T&C_VERSION_DEACTIVATED | SYNC_EVENT | ERROR`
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

## TermsAndConditions
- id
- type: `PII_TERMS | LOAN_APPLICATION_TERMS`
- version: string (e.g. "1.0", "2.0")
- content: string (plain text or markdown)
- status: `Draft | Active | Inactive`
- createdAt
- createdBy: string (user ID)
- activatedAt?: string
- activatedBy?: string

**Version Control Rules:**
- Only ONE Active version per type at any time
- Activating new version auto-deactivates previous Active version
- Draft versions can be edited
- Active/Inactive versions are read-only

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
- `listTermsAndConditions(filters)` (filter by type, status)
- `getTermsById(id)`
- `createTermsVersion(type, version, content)` (creates as Draft)
- `updateTermsContent(id, content)` (only if status = Draft)
- `activateTermsVersion(id)` (sets status = Active, deactivates previous)
- `getActiveTermsByType(type)` (returns current Active version for mobile app)
- `exportCsv(data)` (client-side CSV generation)
- `demo_setLoanStatus(appId, status)`
- `demo_setKycStatus(userId, status)`
- `demo_emitAuditEvent(event)`
- `demo_resetAllData()`

All write operations MUST create an `AuditEvent`.

---

# Module Requirements

## 1) Dashboard
### Purpose
Provide at-a-glance overview of system status and recent activity for back office users.

### Features
**Metric Cards (clickable):**
- Total applications count
- Applications in Review count → navigates to filtered applications list
- Approved today count
- Rejected today count
- KYC pending count → navigates to KYC queue
- Integration health (success rate %, last callback time)

**Recent Activity Feed:**
- Display last 10 audit events
- Show event type icon, summary, timestamp, source
- Clickable to view full audit details

### Acceptance Criteria (MVP)
✅ Dashboard loads metric data from mock API  
✅ All cards display correct counts  
✅ Clicking metric cards navigates to filtered views  
✅ Recent activity updates reflect latest audit events  
✅ Dashboard is read-only (no actions)

---

## 2) Loan Applications Monitoring
### Purpose
Monitor loan applications submitted by users. This is **read-only**—actual loan decisions happen in external loan system.

### Features
**Applications List Page:**
- Table with columns:
  - Application ID (unique identifier)
  - User ID (linked to user profile)
  - Status badge (color-coded)
  - Updated At (timestamp)
  - External Ref ID (from loan system)
  - Flags (warnings like "KYC_PENDING")
  
**Filters:**
- By Status (Draft, Submitted, Review, Approved, etc.)
- By Date Range (created or updated)
- By User ID (search)
- By External Ref ID (search)

**Application Detail Page:**
- **Summary Tab:** Display current status, external ref, timestamps, loan amount, tenor, downpayment, financial info, location (if captured)
- **Audit Timeline Tab:** Show all status changes, field updates, sync events with timestamps and actors
- **Link to User Profile:** Button to view associated user

### Acceptance Criteria (MVP)
✅ List displays all applications from localStorage  
✅ Filters work correctly and update list in real-time  
✅ Detail page loads application by ID  
✅ Audit timeline shows all related events  
✅ Navigation to user profile works  
✅ **No approval/rejection buttons** (monitoring only)

---

## 3) User Profiles
### Purpose
View user information, KYC status, and linked loan applications.

### Features
**User List Page:**
- Table with columns:
  - User ID
  - Name
  - Email/Phone
  - KYC Status badge (color-coded)
  - Last Updated timestamp
  - Risk Tags (if any)
  
**Search & Filter:**
- Search by name, email/phone, or user ID
- Filter by KYC status

**User Detail Page:**
- Profile summary (name, contact, created date)
- KYC status with last updated time
- Button to review KYC (if status = Submitted/UnderReview)
- Linked loan applications table (clickable rows)
- Internal notes field (editable, creates audit event on save)

### Acceptance Criteria (MVP)
✅ User list loads and displays all users  
✅ Search and filters work correctly  
✅ Detail page shows complete user info  
✅ Linked applications are clickable and navigate correctly  
✅ Notes can be added/edited and create audit event  
✅ KYC status links to KYC review page

---

## 4) Manual KYC Review
### Purpose
Allow authorized users (KYC Reviewer role) to review and approve/reject user KYC submissions.

### Features
**KYC Queue Page:**
- List users with status = `Submitted` or `UnderReview`
- Sort by oldest submission first (SLA-friendly)
- Filters:
  - By KYC status
  - By submission date range
- Show days waiting (highlight urgent if >3 days)

**KYC Review Detail Page:**
- User profile summary (name, contact, ID)
- KYC submission timestamp
- Document list with:
  - Document type (ID, Selfie, Address Proof, etc.)
  - Filename and metadata
  - Status badge (Pending, Verified, Rejected)
  - Preview button (shows placeholder modal for POC)
  - Actions: Mark Verified or Rejected + optional note
  
**Final KYC Decision:**
- **Approve KYC** button (requires all docs verified)
- **Reject KYC** button (requires reason text)
- **Request Re-upload** button (resets doc statuses, requires instructions)

**Role-Based Access:**
- Only KYC Reviewer and Admin roles can perform actions
- Viewer role sees "Access Denied" message

### Acceptance Criteria (MVP)
✅ Queue displays users awaiting review, sorted by oldest  
✅ Filters work correctly  
✅ Document preview shows placeholder (POC—no real docs)  
✅ Individual documents can be marked Verified/Rejected  
✅ Final decisions update user KYC status  
✅ All actions create audit events with actor ID  
✅ Role-based access enforced (Viewer cannot act)  
✅ User profile reflects updated KYC status immediately

---

## 5) Audit Logs
### Purpose
Provide complete audit trail of all system events for compliance and troubleshooting.

### Features
**Audit Logs List Page:**
- Table with columns:
  - Timestamp (sortable)
  - Entity Type (LoanApplication, UserProfile, etc.)
  - Entity ID (linked identifier)
  - Event Type badge (STATUS_CHANGE, FIELD_CHANGE, etc.)
  - Summary (human-readable: "STATUS_CHANGE: Review → Approved")
  - Actor Type (system, backoffice_user, etc.)
  - Source System (mobileApp, backOffice, etc.)
  - Actions: "View Details" button
  
**Filters (all combinable):**
- By Entity Type
- By Entity ID (search)
- By Event Type
- By Date Range
- By Actor Type
- By Source System

**Event Detail Modal:**
- Full event metadata in structured view
- Previous/new values (if applicable)
- Field name (if applicable)
- Actor ID
- Complete metadata JSON (expandable)

### Acceptance Criteria (MVP)
✅ All audit events stored in localStorage  
✅ List displays events sorted by newest first  
✅ All filters work and can be combined  
✅ Detail modal shows complete event information  
✅ Entity-specific audit timelines link correctly  
✅ Events created automatically for all write operations

---

## 6) Integration Monitoring
### Purpose
Monitor health and status of integrations with external systems (mobile app, loan engine, KYC system).

### Features
**Health Status Cards:**
- Overall health indicator (Healthy/Degraded/Poor based on success rate)
- Success rate percentage (color-coded)
- Last sync timestamp (relative time: "5 minutes ago")
- Last callback timestamp
- Error count (highlight if >10)
- Last error message (if any)

**Recent Integration Events:**
- Table showing last 20 SYNC_EVENT and ERROR events from audit logs
- Columns: timestamp, entity, source system, event message
- Filter by source system

**Mock Systems (for POC):**
- Mobile App
- Loan Engine Mock
- KYC Mock
- Middleware

### Acceptance Criteria (MVP)
✅ Health status calculated from mock integration data  
✅ Metrics display clearly for non-technical stakeholders  
✅ Recent events pulled from audit logs  
✅ Success rate shown as percentage and status badge  
✅ Timestamps displayed in relative format ("2 hours ago")

---

## 7) Reporting
### Purpose
Export data to CSV for analysis, reporting, and record-keeping.

### Features
**Export Options (each as a card):**

1. **Export Applications CSV**
   - Exports all loan applications with complete data
   - Includes: ID, user ID, status, financial info, timestamps, flags
   - File name includes date: `loan_applications_YYYY-MM-DD.csv`

2. **Export Users CSV**
   - Exports all user profiles
   - Includes: ID, name, contact, KYC status, risk tags, notes
   - File name includes date: `users_YYYY-MM-DD.csv`

3. **Export Audit Logs CSV**
   - Exports all audit events
   - Includes: timestamp, entity, event type, actor, source, changes
   - File name includes date: `audit_logs_YYYY-MM-DD.csv`

4. **Export KYC Queue CSV**
   - Exports current KYC submissions awaiting review
   - Includes: user ID, status, document counts, days waiting
   - File name includes date: `kyc_queue_YYYY-MM-DD.csv`

**Technical Implementation:**
- Client-side CSV generation (no backend)
- Proper escaping of special characters
- UTF-8 encoding
- Browser download trigger

### Acceptance Criteria (MVP)
✅ All export buttons trigger CSV downloads  
✅ CSV files open correctly in Excel/Google Sheets  
✅ Filenames include current date  
✅ Data matches what's visible in respective list pages  
✅ Special characters and commas handled correctly

---

## 8) Terms & Conditions Management
### Purpose
Manage versioned Terms & Conditions that are displayed to users in the mobile app. Supports compliance and legal requirements with full audit trail.

### Concept
Back Office users create and manage T&C documents. Mobile app fetches the **Active** version to show users during onboarding/loan application.

**Two T&C Types:**
1. **PII & Data Privacy Terms** (shown at signup/onboarding)
2. **Loan Application Terms** (shown before loan submission)

### Features
**T&C List Page:**
- Table with columns:
  - T&C Type (PII Terms / Loan Terms)
  - Version (e.g., "1.0", "2.0", "2.1")
  - Status badge (Draft / Active / Inactive)
  - Created At timestamp
  - Created By (user)
  - Activated At (if Active/Inactive)
  - Actions: View/Edit button
  
**Filters:**
- By T&C Type
- By Status

**Visual Indicators:**
- Active version: Green badge, highlighted row
- Only ONE Active version per type visible at top

**T&C Detail/Editor Page:**

**View Mode (all versions):**
- Display T&C type and version
- Show content (plain text or markdown—keep simple for POC)
- Show metadata: status, created by, created at, activated at/by
- Show "Activate" button (if Draft or Inactive)
- Show "Edit" button (only if status = Draft)

**Edit Mode (Draft only):**
- Editable text area for content
- Save button (creates audit event)
- Cancel button

**Create New Version:**
- Button on list page: "Create New Version"
- Modal with:
  - Select T&C Type
  - Enter Version number (e.g., "2.0")
  - Enter initial content
  - Creates as Draft status

**Activation Workflow:**
- Activation button on Draft or Inactive versions
- Shows confirmation modal: "Activate [Type] v[Version]? This will deactivate the current Active version."
- On confirm:
  - Previous Active version → Inactive
  - Selected version → Active
  - Creates TWO audit events (deactivate old, activate new)
  - Records activatedAt timestamp and activatedBy user ID

### Version Control Rules (Enforced)
- **ONE Active version per T&C type** at any time
- Draft versions can be edited
- Active versions are **read-only**
- Inactive versions are **read-only**
- Cannot delete versions (compliance requirement)

### Mock Mobile App Integration
**Mock API Function:**
- `getActiveTermsByType(type)` returns the current Active version
- Used by mobile app to fetch T&C for display
- For POC: Just returns data, no real mobile app integration

### Audit Events
All actions create audit events:
- **T&C_VERSION_CREATED** (type, version, creator)
- **T&C_CONTENT_UPDATED** (type, version, editor)
- **T&C_VERSION_ACTIVATED** (type, version, activator, previous version)
- **T&C_VERSION_DEACTIVATED** (type, version, reason: "replaced by vX.X")

### Role-Based Access
- **Admin role required** to create, edit, and activate T&C
- Viewer and KYC Reviewer roles: read-only access

### Acceptance Criteria (MVP)
✅ List page displays all T&C versions sorted by type and version  
✅ Only ONE Active version per type at any time  
✅ Create new version workflow works (creates as Draft)  
✅ Edit content only works for Draft versions  
✅ Activate version workflow:  
   - Shows confirmation modal  
   - Deactivates previous Active  
   - Sets selected to Active  
   - Creates audit events  
✅ Active/Inactive versions cannot be edited  
✅ All changes recorded in audit logs  
✅ `getActiveTermsByType()` returns correct Active version  
✅ Only Admin can create/edit/activate (role guard)

---

## 9) Admin & Access Control (Mock)
### Purpose
Display role-based access control (RBAC) information and access logs. For POC, roles are assigned at login.

### Roles & Permissions
**Three roles:**

1. **Viewer** (Read-only)
   - View all pages (Dashboard, Applications, Users, Audit, etc.)
   - Cannot perform KYC actions
   - Cannot access Demo Controls
   - Cannot create/edit/activate Terms & Conditions

2. **KYC Reviewer**
   - All Viewer permissions
   - Can review and approve/reject KYC
   - Can mark documents Verified/Rejected
   - Cannot access Demo Controls
   - Cannot manage Terms & Conditions

3. **Admin** (Full access)
   - All KYC Reviewer permissions
   - Can access Demo Controls
   - Can seed/reset demo data
   - Can create/edit/activate Terms & Conditions
   - Full system access

### Features
**Admin Page Content:**
- Current user info card (username, ID, role badge)
- Role permissions matrix (shows what each role can do)
- Access logs table:
  - Recent login events
  - Columns: timestamp, username, role, event type, source
  - Last 20 logins displayed

**Role Assignment (POC):**
- Roles assigned automatically at login based on username:
  - Username contains "admin" → Admin role
  - Username contains "kyc" or "reviewer" → KYC Reviewer role
  - All others → Viewer role

**Access Enforcement:**
- Route guards (redirect to dashboard if insufficient permission)
- UI action guards (hide/disable buttons based on role)
- Show "Access Denied" message if user attempts restricted action

### Acceptance Criteria (MVP)
✅ Current user role displayed correctly  
✅ Permissions matrix clearly shows role capabilities  
✅ Access logs display recent login events  
✅ Viewer role cannot access KYC actions  
✅ Viewer role cannot access Demo Controls  
✅ Viewer role cannot manage Terms & Conditions  
✅ KYC Reviewer can perform KYC actions  
✅ Admin can access all features  
✅ Role-based UI elements hide/show correctly

---

## 10) Demo Controls (Mandatory)
### Purpose
**CRITICAL FOR POC**: Allow BD and stakeholders to simulate system behavior without real backend. Enables complete demo of monitoring and workflow features.

### Role Requirement
**Admin role only**—other roles see "Access Denied" message.

### Features
**Data Management:**
- **Seed Demo Data** button
  - Creates 20 sample users (various KYC statuses)
  - Creates 30 loan applications (various statuses)
  - Creates ~80 KYC documents
  - Creates sample audit events
  - Creates sample T&C versions (2-3 versions per type)
  - Generates mock integration status
  - Shows success message with counts
  
- **Reset All Data** button
  - Confirmation modal: "This will DELETE ALL DATA (except your login)"
  - Clears all localStorage (except current user session)
  - Shows success message

**Simulate Loan Updates:**
- Table showing first 10 applications
- Dropdown per row to change status (Review, Approved, Rejected, Signed, Disbursed, Cancelled)
- Simulates external loan system updating status
- Creates audit event with source = "loanEngineMock"

**Simulate KYC Updates:**
- Table showing first 10 users
- Dropdown per row to change KYC status (NotSubmitted, Submitted, UnderReview, Approved, Rejected)
- Simulates user or KYC system status changes
- Creates audit event with source = "kycMock"

**Simulate Integration Events:**
- **Simulate Callback Event** button
  - Creates mock SYNC_EVENT audit entry
  - Simulates external system callback
  - Updates integration monitoring metrics
  
- **Simulate Error Event** button
  - Creates mock ERROR audit entry
  - Simulates integration failure
  - Increases error count in monitoring

### User Instructions
**Prominent help text on page:**
1. Start by seeding demo data
2. Navigate through the app to see populated data
3. Use status change controls to simulate real-time updates
4. Check audit logs to see all events recorded
5. Reset data when you want to start fresh

### Acceptance Criteria (MVP)
✅ Only Admin role can access (route guard)  
✅ Seed data creates realistic sample data  
✅ Reset data clears everything except login session  
✅ Loan status changes:  
   - Update application status  
   - Create audit event  
   - Reflect in dashboard stats  
✅ KYC status changes:  
   - Update user KYC status  
   - Create audit event  
   - Update KYC queue  
✅ Integration events update monitoring page  
✅ All simulated changes create proper audit events  
✅ BD can demo complete workflow without real backend

---

# UX Notes (Keep Simple)
- Use a left sidebar navigation
- Use tables for list pages (sortable columns preferred)
- Use tabs on detail pages: "Summary", "Audit Timeline", "Linked Entities"
- Keep text very readable for non-technical stakeholders
- Color-code status badges consistently (green = approved/active, yellow = pending/review, red = rejected/inactive, blue = submitted/info, gray = draft/neutral)
- Show confirmation modals for destructive actions (activate T&C, reset data, KYC decisions)
- Use relative timestamps where helpful ("5 minutes ago" vs "2024-12-17 10:30:00")
- Provide clear visual feedback for role-based access (hide/disable buttons, show "Access Denied" messages)

---

# Definition of Done (POC)
- App runs locally and is demo-ready
- Dashboard → Applications → Detail → Audit timeline works
- Users → KYC queue → KYC review decision works
- Terms & Conditions → Create/Edit/Activate workflow works
- Audit Logs searchable and complete
- Demo Controls can simulate end-to-end updates
- All state persists in localStorage and survives refresh
- Role-based access control enforced (Viewer, KYC Reviewer, Admin)
- All write operations create audit events

---

# Module Summary

**Total: 10 Modules**

| # | Module Name | Purpose | Key Feature |
|---|-------------|---------|-------------|
| 1 | Dashboard | Overview & metrics | At-a-glance system status |
| 2 | Loan Applications Monitoring | Track loan applications | Read-only monitoring with audit timeline |
| 3 | User Profiles | View user info | Profile + linked applications + notes |
| 4 | Manual KYC Review | Review & approve KYC | Document verification + final decision |
| 5 | Audit Logs | Complete audit trail | Searchable event history |
| 6 | Integration Monitoring | System health | Integration status & errors |
| 7 | Reporting | Export data | CSV downloads for analysis |
| 8 | Terms & Conditions Management | Manage legal terms | Versioned T&C with activation workflow |
| 9 | Admin & Access Control | RBAC & access logs | Role-based permissions |
| 10 | Demo Controls | Simulation tools | Seed data + simulate updates |

**Role Requirements:**
- **Viewer**: Read-only access (modules 1-7)
- **KYC Reviewer**: Can review KYC (modules 1-7 + KYC actions in module 4)
- **Admin**: Full access (all modules including 8, 10)

**This is a POC** — All features use mock data, localStorage persistence, and simulated integrations. Ready for BD demos and stakeholder review.

