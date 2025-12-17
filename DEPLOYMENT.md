# GitHub Pages Deployment Guide

Complete guide to deploy the Loan Back Office POC to GitHub Pages.

---

## Prerequisites

- Git installed on your computer
- A GitHub account
- The application running locally (you've tested it with `npm start`)

---

## Step-by-Step Deployment

### Step 1: Update package.json Homepage

1. Open `package.json`
2. Find the line:
   ```json
   "homepage": "https://YOUR_GITHUB_USERNAME.github.io/loan_application_backoffice",
   ```
3. Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username

**Example:**
```json
"homepage": "https://johndoe.github.io/loan_application_backoffice",
```

### Step 2: Install gh-pages Package

```bash
npm install
```

This will install the `gh-pages` package which handles deployment.

### Step 3: Create GitHub Repository

1. Go to [GitHub](https://github.com) and log in
2. Click the **+** icon → **New repository**
3. Set repository name: `loan_application_backoffice`
4. Choose **Public** (required for free GitHub Pages)
5. **Do NOT** initialize with README, .gitignore, or license
6. Click **Create repository**

### Step 4: Initialize Git and Push to GitHub

From your project directory:

```bash
# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit - Loan Back Office POC"

# Add remote (replace YOUR_GITHUB_USERNAME with your username)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/loan_application_backoffice.git

# Push to main branch
git branch -M main
git push -u origin main
```

### Step 5: Deploy to GitHub Pages

```bash
npm run deploy
```

This command will:
1. Build your React app (`npm run build`)
2. Create a `gh-pages` branch
3. Push the build folder to that branch

**Wait 2-3 minutes** for GitHub Pages to activate.

### Step 6: Enable GitHub Pages (if needed)

If your site doesn't appear:

1. Go to your repository on GitHub
2. Click **Settings** tab
3. Scroll to **Pages** section (left sidebar)
4. Under **Source**, select:
   - Branch: `gh-pages`
   - Folder: `/ (root)`
5. Click **Save**

### Step 7: Access Your Live App

Your app is now live at:
```
https://YOUR_GITHUB_USERNAME.github.io/loan_application_backoffice
```

---

## Quick Command Reference

```bash
# Deploy or update your app
npm run deploy

# Update after making changes
git add .
git commit -m "Description of changes"
git push
npm run deploy
```

---

## Important Notes

### ⚠️ Routing on GitHub Pages

GitHub Pages serves static files, so **React Router** may have issues on page refresh. There are two solutions:

#### Option 1: Use Hash Router (Simplest for POC)

Update `src/App.tsx`:

```typescript
// Change this:
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// To this:
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

// Then change:
<BrowserRouter>
  ...
</BrowserRouter>

// To:
<HashRouter>
  ...
</HashRouter>
```

URLs will have `#` in them (e.g., `yoursite.com/#/dashboard`) but will work perfectly.

#### Option 2: Custom 404 Page (More complex)

Create `public/404.html` that redirects to `index.html` with the path. This is more complex and not necessary for a POC.

### 🔄 localStorage Limitation

Data is stored in the browser's localStorage, so:
- Each user has their own separate data
- Data persists per browser/device
- Clearing browser data will reset the app

### 🔐 GitHub Pages is Public

Anyone with the URL can access your app. For a real production app, you'd need:
- Private hosting
- Authentication backend
- Database instead of localStorage

---

## Troubleshooting

### Blank page after deployment?

**Check the homepage URL:**
- Must match exactly: `https://YOUR_USERNAME.github.io/REPO_NAME`
- Case-sensitive
- No trailing slash

**Clear browser cache:**
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)

### 404 on page refresh?

Use HashRouter (see Routing section above).

### Build fails?

```bash
# Clean and rebuild
rm -rf node_modules build package-lock.json
npm install
npm run build
npm run deploy
```

### Changes not showing?

```bash
# Force rebuild and deploy
rm -rf build
npm run deploy
```

Wait 5 minutes and hard refresh your browser.

### Git authentication issues?

Use a Personal Access Token:
1. GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Generate new token with `repo` scope
3. Use token as password when pushing

---

## Updating Your Deployed App

When you make changes:

```bash
# 1. Make your code changes

# 2. Test locally
npm start

# 3. Commit to git
git add .
git commit -m "Description of changes"
git push

# 4. Deploy updated version
npm run deploy
```

---

## Custom Domain (Optional)

To use your own domain (e.g., `backoffice.yourdomain.com`):

1. Update `package.json` homepage:
   ```json
   "homepage": "https://backoffice.yourdomain.com",
   ```

2. Create `public/CNAME` file:
   ```
   backoffice.yourdomain.com
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

4. Add DNS record at your domain provider:
   ```
   Type: CNAME
   Name: backoffice
   Value: YOUR_GITHUB_USERNAME.github.io
   ```

5. Wait for DNS propagation (5-60 minutes)

---

## Alternative: Deploy to Netlify

If you prefer Netlify over GitHub Pages:

1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Build the app:
   ```bash
   npm run build
   ```

3. Deploy:
   ```bash
   netlify deploy --prod --dir=build
   ```

**Advantages over GitHub Pages:**
- Supports React Router without HashRouter
- Faster deployment
- Free SSL certificates
- Better performance

---

## Demo Tips for GitHub Pages Version

When demoing the live version:

1. **Seed data first:**
   - Login as admin
   - Go to Demo Controls
   - Click "Seed Demo Data"

2. **Share the link:**
   - Send: `https://YOUR_USERNAME.github.io/loan_application_backoffice`
   - Include demo credentials: `admin` / `test123`

3. **Reset between demos:**
   - Demo Controls → Reset All Data
   - Seed Demo Data again

4. **Remember:**
   - Each browser/user has separate data
   - Data persists in that browser
   - Tell users to seed data first

---

## Security Reminder

This POC:
- ✅ Perfect for demos and internal review
- ✅ Shows functionality and UI
- ❌ NOT suitable for production with real data
- ❌ No backend security
- ❌ No data encryption
- ❌ Public access

For production, you need:
- Backend API with authentication
- Database (not localStorage)
- Private hosting
- HTTPS and security headers
- Data encryption

---

## Need Help?

- **Deployment fails:** Check build output for errors
- **404 errors:** Use HashRouter or check homepage URL
- **Data issues:** localStorage is per-browser
- **Git issues:** Check remote URL and credentials

---

**Your app is ready to share! 🚀**

