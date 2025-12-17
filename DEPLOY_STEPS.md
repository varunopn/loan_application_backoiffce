# 🚀 Quick Deploy to GitHub Pages

**5-Minute Deployment Guide**

---

## Before You Start

✅ App runs locally (`npm start` works)  
✅ You have a GitHub account  
✅ Git is installed

---

## Step 1: Update package.json (1 min)

Open `package.json` and change this line:

```json
"homepage": "https://YOUR_GITHUB_USERNAME.github.io/loan_application_backoffice",
```

**Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username!**

Example: If your username is `johndoe`:
```json
"homepage": "https://johndoe.github.io/loan_application_backoffice",
```

---

## Step 2: Install Deploy Tool (30 sec)

```bash
npm install
```

---

## Step 3: Create GitHub Repository (1 min)

1. Go to https://github.com/new
2. Repository name: `loan_application_backoffice`
3. Select **Public**
4. **Don't check** any initialization options
5. Click **Create repository**

---

## Step 4: Push to GitHub (1 min)

**Copy these commands and replace `YOUR_GITHUB_USERNAME`:**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/loan_application_backoffice.git
git branch -M main
git push -u origin main
```

---

## Step 5: Deploy! (2 min)

```bash
npm run deploy
```

Wait for it to finish (takes ~1-2 minutes).

---

## Step 6: View Your Live App

Open in browser:
```
https://YOUR_GITHUB_USERNAME.github.io/loan_application_backoffice
```

**Login with:** `admin` / `test123`

**First thing to do:** Demo Controls → Seed Demo Data

---

## ⚠️ Important: Fix Routing Issues

If you get blank pages when clicking links, update `src/App.tsx`:

**Line 2 - Change from:**
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
```

**To:**
```typescript
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
```

**Line 13 - Change from:**
```typescript
<BrowserRouter>
```

**To:**
```typescript
<HashRouter>
```

**Line 36 - Change from:**
```typescript
</BrowserRouter>
```

**To:**
```typescript
</HashRouter>
```

Then redeploy:
```bash
git add .
git commit -m "Fix routing for GitHub Pages"
git push
npm run deploy
```

---

## Update After Changes

Every time you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
npm run deploy
```

---

## Share Your Demo

Send this info to stakeholders:

```
🔗 Live Demo: https://YOUR_USERNAME.github.io/loan_application_backoffice

📝 Login Credentials:
   Username: admin
   Password: test123

⚠️ First Time Setup:
   1. Login with the credentials above
   2. Click "Demo Controls" in the sidebar
   3. Click "Seed Demo Data" button
   4. Now you can explore all features!

💡 Note: Data is stored in your browser. Each person 
   needs to seed their own demo data.
```

---

## Troubleshooting

### Blank Page?
→ Check homepage URL in package.json matches exactly  
→ Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

### 404 on Navigation?
→ Switch to HashRouter (see "Fix Routing Issues" above)

### Changes Not Showing?
→ Wait 5 minutes after deploy  
→ Hard refresh browser  
→ Clear browser cache

### Build Fails?
```bash
rm -rf node_modules build
npm install
npm run deploy
```

---

**That's it! You're live! 🎉**

For detailed information, see [DEPLOYMENT.md](DEPLOYMENT.md)

