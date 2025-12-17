# Demo Cheat Sheet

Quick reference for demonstrating the Back Office POC.

---

## 🚀 Quick Start Commands

```bash
cd /Users/varun.d/Desktop/loan_application_backoffice
npm install
npm start
```

Open http://localhost:3000

---

## 🔑 Login Credentials

| Username | Role | Access Level |
|----------|------|--------------|
| `admin` | Admin | Full access + Demo Controls |
| `kyc_reviewer` | KYC Reviewer | Can review/approve KYC |
| `viewer` | Viewer | Read-only |

**Password:** Any value works

---

## 📋 First-Time Setup Checklist

- [ ] Login as `admin`
- [ ] Go to **Demo Controls**
- [ ] Click **Seed Demo Data**
- [ ] Wait for success message
- [ ] ✅ Ready to demo!

---

## 🎬 5-Minute Demo Script

### 1️⃣ Dashboard (30 sec)
- Show overview stats
- Click **KYC Pending** card → goes to queue
- Show recent activity feed

### 2️⃣ KYC Review (90 sec)
- Click **Review KYC** on any user
- Mark documents **Verified**
- Click **Approve KYC**
- Show success message

### 3️⃣ Audit Trail (60 sec)
- Go to **Audit Logs**
- Find your KYC approval
- Click **View Details**
- Show complete metadata

### 4️⃣ Application Monitoring (60 sec)
- Go to **Loan Applications**
- Filter by Status: **Review**
- Open any application
- Show **Audit Timeline** tab

### 5️⃣ Admin Features (60 sec)
- Go to **Demo Controls**
- Change loan status: Review → Approved
- Return to **Dashboard** → show updated stats
- Export **Applications CSV**

---

## 🗺️ Navigation Map

```
├── Dashboard                 # Overview & stats
├── Loan Applications        # All applications
│   └── /applications/:id    # Detail + timeline
├── User Profiles            # All users
│   └── /users/:id          # Profile + linked apps
├── KYC Review               # KYC queue
│   └── /kyc/:userId        # Review detail
├── Audit Logs               # Full audit trail
├── Integration              # System health
├── Reporting                # CSV exports
├── Admin                    # Roles & access
└── Demo Controls            # Seed & simulate (Admin only)
```

---

## 🎯 Key Features to Highlight

### ✅ Must Show
1. **Role-based access** - Login as different roles
2. **KYC workflow** - Complete approval process
3. **Audit trail** - Every action is logged
4. **Real-time updates** - Change status, see dashboard update
5. **Data export** - Download CSV reports

### 💡 Nice to Show
6. **Filtering** - Search applications/users
7. **Document preview** - Modal with placeholder
8. **Integration health** - Success rate monitoring
9. **User notes** - Add internal notes to profiles
10. **Demo controls** - Simulate external events

---

## 🔧 Common Demo Actions

### Approve a KYC Submission
```
KYC Review → Review KYC → Verify docs → Approve KYC
```

### Change Loan Status
```
Demo Controls → Find application → Select new status
```

### Export Data
```
Reporting → Click any Export button → CSV downloads
```

### View Audit Trail
```
Audit Logs → Filter → Click View Details
```

### Add User Notes
```
Users → View Profile → Edit notes → Save Notes
```

---

## 🎨 Visual Highlights

### Color-Coded Badges
- 🟦 **Blue** - Submitted, In Review, Info
- 🟨 **Yellow** - Review, Pending, Warning  
- 🟩 **Green** - Approved, Verified, Success
- 🟥 **Red** - Rejected, Error, Danger
- ⚪ **Gray** - Draft, Not Submitted, Neutral

### Clickable Stats Cards
All dashboard cards navigate to filtered views

### Real-Time Activity Feed
Shows last 10 events with icons

---

## 💬 Talking Points

### For Business Stakeholders
- "Monitor all loan applications in real-time"
- "Complete audit trail for compliance"
- "Streamlined KYC review process"
- "Export data for analysis"
- "Integration health monitoring"

### For Technical Stakeholders
- "Built with React + TypeScript"
- "Mock API with localStorage (POC)"
- "Role-based access control"
- "Audit events on every data change"
- "Client-side CSV export"

### For Product Teams
- "Simple, clean UI"
- "Intuitive navigation"
- "Filter and search everywhere"
- "Mobile-friendly sidebar"
- "Ready for BD demos"

---

## 🐛 Quick Fixes

### Nothing shows up after seeding?
→ Refresh page (F5)

### Can't approve KYC?
→ Mark all documents as Verified first

### Demo Controls not visible?
→ Login as user with "admin" in username

### Want to start over?
→ Demo Controls → Reset All Data → Seed Demo Data

### Browser console errors?
→ Clear localStorage: DevTools (F12) → Application → Local Storage → Clear

---

## 📊 Sample Data Overview

**After seeding, you get:**
- 20 users (various KYC statuses)
- 30 loan applications (various statuses)
- ~80 KYC documents
- Sample audit events
- Mock integration status

---

## 🎤 Demo Tips

### DO:
✅ Start with Dashboard overview  
✅ Show end-to-end KYC workflow  
✅ Demonstrate audit trail  
✅ Export a CSV file  
✅ Log in as different roles  

### DON'T:
❌ Skip seeding data  
❌ Show technical errors  
❌ Spend too long on one page  
❌ Forget to highlight role permissions  
❌ Miss the audit logs feature  

---

## ⏱️ Time Estimates

| Task | Duration |
|------|----------|
| Installation | 2 min |
| First login + seed | 1 min |
| Full feature demo | 5 min |
| Deep dive | 15 min |
| Q&A session | 10 min |

---

## 🔗 Quick Links

- **Full README:** `README.md`
- **Quick Start:** `QUICKSTART.md`
- **Deploy Guide:** `DEPLOY_STEPS.md` (5 min setup)
- **Full Deployment:** `DEPLOYMENT.md` (detailed guide)
- **Requirements:** `requirement.md`
- **Local URL:** http://localhost:3000
- **Live URL:** https://YOUR_USERNAME.github.io/loan_application_backoffice (after deploy)

---

## 📱 Mobile View

Sidebar auto-collapses on mobile  
All tables scroll horizontally  
Touch-friendly buttons

---

**Print this page for easy reference during demos! 📄**

