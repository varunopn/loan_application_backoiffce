# Loan Back Office POC

A comprehensive Back Office web application for monitoring loan applications, managing user profiles, and conducting manual KYC reviews.

## Features

✅ **Dashboard** - Overview of applications, KYC queue, and integration health  
✅ **Loan Applications Monitoring** - View and track all loan applications  
✅ **User Profiles** - Manage user information and internal notes  
✅ **Manual KYC Review** - Review documents and approve/reject KYC submissions  
✅ **Audit Logs** - Complete audit trail with advanced filtering  
✅ **Integration Monitoring** - Track external system health and sync status  
✅ **Reporting** - Export data to CSV for analysis  
✅ **Admin & Access Control** - Role-based access with 3 permission levels  
✅ **Demo Controls** - Simulate system events and manage test data

## Tech Stack

- **React 18** with TypeScript
- **React Router 6** for navigation
- **localStorage** for persistence (POC only)
- Mock API service with deterministic fake data
- Clean, modern UI with custom CSS

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

> **⚠️ IMPORTANT:** Do NOT run `npm audit fix --force` as it will break the installation! The dependency warnings are normal for this POC and won't affect functionality.

### Troubleshooting Installation

If you see "react-scripts: command not found":

```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

## Demo Usage

### 1. Login

Use any username and password to log in. Role assignment is based on username:

- Username containing **"admin"** → **Admin** role (full access)
- Username containing **"kyc"** or **"reviewer"** → **KYC Reviewer** role (can review KYC)
- Other usernames → **Viewer** role (read-only)

**Examples:**
- `admin` / `password` → Admin
- `kyc_reviewer` / `test123` → KYC Reviewer  
- `john_doe` / `anything` → Viewer

### 2. Seed Demo Data

1. Log in as an admin user
2. Navigate to **Demo Controls** (in sidebar)
3. Click **"Seed Demo Data"** to create:
   - 20 sample users
   - 30 loan applications
   - KYC documents
   - Sample audit events

### 3. Explore the Application

- **Dashboard**: See stats and recent activity
- **Loan Applications**: Filter and view application details
- **Users**: Search users and view profiles
- **KYC Review**: Process KYC submissions (requires KYC Reviewer or Admin role)
- **Audit Logs**: Search and filter all system events
- **Integration**: Monitor external system health
- **Reports**: Export data to CSV
- **Admin**: View roles and access logs
- **Demo Controls**: Simulate status changes and events (Admin only)

### 4. Test KYC Workflow

1. Go to **KYC Review** in the sidebar
2. Click **"Review KYC"** for a user with Submitted/UnderReview status
3. Mark documents as Verified or Rejected
4. Submit final KYC decision (Approve/Reject/Request Re-upload)
5. Check **Audit Logs** to see all events recorded

### 5. Simulate Updates

In **Demo Controls** (Admin only):
- Change loan application statuses
- Update KYC statuses
- Generate callback events
- Simulate integration errors

### 6. Reset Data

Click **"Reset All Data"** in Demo Controls to clear all data and start fresh (your login session persists).

## Module Overview

### Dashboard
- Key metrics cards (clickable to navigate)
- Recent activity feed
- Integration health status

### Loan Applications Monitoring
- List view with filtering by status, user, date, external ref ID
- Detail view with complete application data
- Audit timeline showing all status changes

### User Profiles
- Search by name, email, phone, or user ID
- View linked loan applications
- Add internal notes (creates audit events)

### Manual KYC Review
- Queue sorted by oldest first (SLA-friendly)
- Review individual documents with preview
- Approve/Reject/Request Re-upload actions
- Full audit trail of decisions

### Audit Logs
- Global search across all events
- Filter by entity type, event type, actor, source system
- Detailed event metadata viewer

### Integration Monitoring
- Last sync and callback times
- Success rate and error count
- Recent integration events

### Reporting
- Export Applications to CSV
- Export Users to CSV
- Export Audit Logs to CSV
- Export KYC Queue to CSV

### Admin & Access Control
- View current role and permissions
- Access logs showing login history
- RBAC documentation

### Demo Controls
- Seed/Reset demo data
- Simulate loan status changes
- Simulate KYC updates
- Generate callback and error events

## Architecture

### Data Flow
```
Pages/Components → Mock API Service → localStorage
                    ↓
              Audit Event Creation
```

### Route Protection
All routes except `/login` are protected by authentication guard.

### State Management
- Auth context for user session
- localStorage for all data persistence
- Automatic audit event creation on data changes

## Data Models

- **LoanApplication**: Application details, status, financial info
- **UserProfile**: User info, KYC status, risk tags
- **DocumentItem**: KYC documents with verification status
- **AuditEvent**: Complete audit trail
- **IntegrationStatus**: External system health

## Role Permissions

| Feature | Viewer | KYC Reviewer | Admin |
|---------|--------|--------------|-------|
| View Dashboard | ✅ | ✅ | ✅ |
| View Applications | ✅ | ✅ | ✅ |
| View Users | ✅ | ✅ | ✅ |
| View Audit Logs | ✅ | ✅ | ✅ |
| Review KYC | ❌ | ✅ | ✅ |
| Approve/Reject KYC | ❌ | ✅ | ✅ |
| Demo Controls | ❌ | ❌ | ✅ |

## Development Notes

### POC Limitations
- Uses localStorage (no real backend)
- Mock authentication (any password works)
- No real document preview (shows placeholder)
- No real external integrations
- Client-side only (no server)

### Production Considerations
For a production version, you would need:
- Real backend API with database
- Proper authentication (JWT, OAuth)
- Document storage service (S3, etc.)
- Real KYC integration
- Server-side validation
- Pagination for large datasets
- WebSocket for real-time updates
- Proper error handling and logging

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.tsx       # Main layout with sidebar
│   └── ProtectedRoute.tsx # Auth guard
├── contexts/            # React contexts
│   └── AuthContext.tsx  # Authentication context
├── pages/               # Page components
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── ApplicationsList.tsx
│   ├── ApplicationDetail.tsx
│   ├── UsersList.tsx
│   ├── UserDetail.tsx
│   ├── KycQueue.tsx
│   ├── KycReview.tsx
│   ├── AuditLogs.tsx
│   ├── IntegrationMonitoring.tsx
│   ├── Reporting.tsx
│   ├── Admin.tsx
│   └── DemoControls.tsx
├── services/            # Business logic
│   └── mockApi.ts       # Mock API with localStorage
├── styles/              # CSS files
├── types.ts             # TypeScript interfaces
├── App.tsx              # App root with routing
└── index.tsx            # Entry point
```

## Deployment to GitHub Pages

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for complete deployment guide.

**Quick deploy:**

1. Update `homepage` in `package.json` with your GitHub username
2. Install gh-pages: `npm install`
3. Create GitHub repository
4. Push code to GitHub
5. Deploy: `npm run deploy`

Your app will be live at: `https://YOUR_USERNAME.github.io/loan_application_backoffice`

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run deploy` - Deploy to GitHub Pages

## Browser Support

Modern browsers (Chrome, Firefox, Safari, Edge) with ES6+ support.

## License

This is a POC/demo project for internal use.

## Support

For questions or issues, contact the development team.

