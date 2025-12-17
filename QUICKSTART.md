# Quick Start Guide

Get the Loan Back Office POC running in 5 minutes.

---

## Prerequisites

- **Node.js** version 16 or higher ([Download here](https://nodejs.org/))
- A modern web browser (Chrome, Firefox, Safari, or Edge)

---

## Installation

1. **Navigate to the project folder:**
   ```bash
   cd /Users/varun.d/Desktop/loan_application_backoffice
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   *This will take 1-2 minutes.*

   > **⚠️ IMPORTANT:** You will see some deprecation warnings - this is normal! Do NOT run `npm audit fix --force` as it will break the installation.

3. **Start the application:**
   ```bash
   npm start
   ```
   *The app will automatically open at http://localhost:3000*

---

## First Time Setup

### Step 1: Login

When the login page appears:

```
Username: admin
Password: test123
```

> **Tip:** Role assignment is automatic based on username:
> - Contains "admin" → Admin (full access)
> - Contains "kyc" or "reviewer" → KYC Reviewer
> - Anything else → Viewer (read-only)

### Step 2: Seed Demo Data

1. Click **Demo Controls** in the left sidebar
2. Click the **🌱 Seed Demo Data** button
3. Wait for the success message

**You now have:**
- 20 sample users
- 30 loan applications
- KYC documents
- Sample audit events

### Step 3: Explore!

You're ready to demo the application.

---

## Common Tasks

### Demo the Full KYC Workflow

1. **View the queue:**
   - Click **KYC Review** in sidebar
   - See users waiting for review (sorted by oldest first)

2. **Review a submission:**
   - Click **Review KYC** on any user
   - Mark documents as **Verified** or **Rejected**
   - Click **Approve KYC** (requires all docs verified)

3. **Verify it worked:**
   - Go to **Audit Logs**
   - Filter by Event Type: **KYC Decision**
   - See your approval recorded

### Monitor Loan Applications

1. Click **Loan Applications** in sidebar
2. Use filters to find specific applications:
   - Filter by Status: **Review**
   - Click **View Details** on any application
3. Click the **Audit Timeline** tab to see status history

### Simulate External Updates

1. Go to **Demo Controls** (Admin only)
2. **Change a loan status:**
   - Find an application in the table
   - Select new status from dropdown (e.g., "Approved")
3. **Check it updated:**
   - Go to **Dashboard**
   - See "Approved Today" count increased
   - Go to **Audit Logs** to see the event

### Export Data

1. Click **Reporting** in sidebar
2. Choose what to export:
   - **Loan Applications CSV** - All application data
   - **Users CSV** - All user profiles
   - **Audit Logs CSV** - Complete audit trail
   - **KYC Queue CSV** - Current KYC submissions
3. File downloads automatically

### View Integration Health

1. Click **Integration** in sidebar
2. See:
   - Success rate (should be ~95%)
   - Last sync time
   - Recent integration events

---

## Demo Flow (5 Minutes)

Perfect for showing stakeholders:

**Minute 1-2: Overview**
- Login → Show **Dashboard**
- Explain the metrics cards
- Click "KYC Pending" card → goes to KYC Queue

**Minute 2-3: KYC Review**
- Click **Review KYC** on a user
- Show document list
- Mark a document as **Verified**
- Click **Approve KYC**
- Explain this creates audit events

**Minute 3-4: Monitoring**
- Go to **Audit Logs**
- Show the KYC approval you just made
- Click **View Details** to show full metadata
- Go to **Loan Applications**
- Filter by Status: **Review**
- Click into an application detail
- Show the **Audit Timeline** tab

**Minute 4-5: Admin Features**
- Go to **Demo Controls**
- Change a loan status from "Review" to "Approved"
- Go back to **Dashboard** - show updated stats
- Go to **Reporting** → Export Applications CSV
- Show the downloaded file

---

## Test Different Roles

### Admin User (Full Access)
```
Username: admin
Password: anything
```
Can access everything including Demo Controls.

### KYC Reviewer (Can Review KYC)
```
Username: kyc_reviewer
Password: anything
```
Can review and approve KYC but no Demo Controls.

### Viewer (Read Only)
```
Username: john_viewer
Password: anything
```
Can only view data, cannot make changes.

---

## Reset Everything

If you want to start fresh:

1. Login as **admin**
2. Go to **Demo Controls**
3. Click **🗑️ Reset All Data**
4. Click **🌱 Seed Demo Data** again

---

## Troubleshooting

### Port 3000 already in use?

**Kill the existing process:**
```bash
# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Or use a different port:**
```bash
PORT=3001 npm start
```

### Dependencies won't install?

**Clear cache and retry:**
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### "react-scripts: command not found" error?

This happens if you ran `npm audit fix --force`. **Fix it:**
```bash
rm -rf node_modules package-lock.json
npm install
npm start
```

### App won't start?

**Check Node version:**
```bash
node --version
```
Should be v16 or higher. If not, update Node.js.

### Data looks corrupted?

**Clear browser storage:**
1. Open browser DevTools (F12)
2. Go to Application → Storage
3. Click "Clear site data"
4. Refresh the page
5. Re-seed data in Demo Controls

### Blank page after login?

**Check browser console:**
1. Press F12 to open DevTools
2. Look for errors in Console tab
3. Try clearing localStorage (see above)

---

## Quick Reference

### Useful URLs
- **App:** http://localhost:3000
- **Login:** http://localhost:3000/login
- **Dashboard:** http://localhost:3000/

### Default Credentials
| Username | Password | Role |
|----------|----------|------|
| admin | (any) | Admin |
| kyc_reviewer | (any) | KYC Reviewer |
| viewer | (any) | Viewer |

### Key Shortcuts
- **Reload data:** Refresh the browser (F5)
- **Clear data:** Demo Controls → Reset All Data
- **DevTools:** F12 (to inspect localStorage)

---

## What's Next?

📖 **Read the full documentation:** See `README.md` for detailed architecture and feature descriptions

🔍 **Explore the code:** Check `src/` folder to understand the implementation

🎨 **Customize:** Modify styles in `src/styles/` or add new features

🚀 **Deploy to GitHub Pages:** See `DEPLOY_STEPS.md` for 5-minute deployment guide

---

## Deploy to GitHub Pages (Optional)

Want to share a live demo? Deploy to GitHub Pages in 5 minutes:

1. **See the guide:** `DEPLOY_STEPS.md`
2. **Update package.json** with your GitHub username
3. **Run:** `npm run deploy`
4. **Share:** `https://YOUR_USERNAME.github.io/loan_application_backoffice`

Full details in [DEPLOYMENT.md](DEPLOYMENT.md)

---

## Need Help?

- Check the full **README.md** for detailed information
- Inspect browser console (F12) for errors
- Check localStorage in DevTools → Application → Local Storage
- Deployment issues? See **DEPLOYMENT.md**

---

**You're all set! Happy demo-ing! 🚀**

