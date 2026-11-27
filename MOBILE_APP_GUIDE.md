# Masjidul Muhaymin Mobile App Guide (മൊബൈൽ ആപ്പ് ഗൈഡ്)

The Masjidul Muhaymin Mahall System supports two mobile deployment options:

---

### Option 1: Progressive Web App (PWA) — Instant 1-Tap Install (Recommended for 20–50 Users)
Works instantly on **both Android and iPhone (iOS)** without needing app store approvals, file transfers, or APK installations.

#### How Users Install it on Mobile:
1. **On Android (Chrome / Brave / Edge)**:
   - Open the Mahall URL (e.g. `https://your-app.onrender.com` or local server IP).
   - Chrome will show an automatic banner: **"Add Masjidul Muhaymin to Home Screen"** / **"Install App"**.
   - Tap **Install**. The mosque icon will appear on the phone's app drawer and home screen.
2. **On iPhone (Safari)**:
   - Open the URL in Safari.
   - Tap the **Share** button (box with an arrow pointing up at the bottom).
   - Scroll down and tap **"Add to Home Screen"** (ഹോം സ്ക്രീനിലേക്ക് ചേർക്കുക).
   - Tap **Add**. The app opens in full-screen standalone mode without the Safari address bar.

---

### Option 2: Native Android APK (`android-project/`)
The workspace includes a complete native Android project located at `c:\Users\shahe\Downloads\masjidul muhaymin\android-project`.

#### How to Build the `.apk` file:
Since Android Studio is already installed on your PC at `C:\Program Files\Android\Android Studio`:

1. Open **Android Studio**.
2. Click **Open Project** and select the folder:
   `c:\Users\shahe\Downloads\masjidul muhaymin\android-project`
3. Wait for Android Studio to index the files.
4. Click the top menu: **Build ➔ Build Bundle(s) / APK(s) ➔ Build APK(s)**.
5. Once complete, click the **locate** popup link at the bottom right.
6. Your installable `app-debug.apk` file is ready to send via WhatsApp or Bluetooth to any Android phone!
