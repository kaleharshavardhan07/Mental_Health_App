# Mental Health Assessment — React Native App

A React Native (Expo) mobile app that connects to the existing Node.js/Express backend.  
Every screen mirrors the corresponding EJS view in `/views`.

---

## Project Structure

```
MentalHealthApp/
├── App.js                          ← Root — wraps AuthProvider + Navigator
├── app.json                        ← Expo config (permissions, name, etc.)
├── src/
│   ├── api/
│   │   ├── client.js               ← Axios instance (BASE_URL config here)
│   │   ├── auth.js                 ← Auth API calls
│   │   └── tests.js                ← Test API calls
│   ├── context/
│   │   └── AuthContext.js          ← Global auth state
│   ├── navigation/
│   │   └── AppNavigator.js         ← Stack navigator (9 screens)
│   ├── components/
│   │   ├── AppButton.js            ← Reusable button
│   │   ├── AppInput.js             ← Reusable text input
│   │   ├── StatCard.js             ← Dashboard stat card
│   │   └── TestHistoryCard.js      ← Dashboard test row card
│   ├── screens/
│   │   ├── HomeScreen.js           ← Landing page  (index.ejs)
│   │   ├── LoginScreen.js          ← Login         (login.ejs)
│   │   ├── SignupScreen.js         ← Signup        (signup.ejs)
│   │   ├── ConsentScreen.js        ← Consent       (consent.ejs)
│   │   ├── DashboardScreen.js      ← Dashboard     (dashboard.ejs)
│   │   ├── TestSelectScreen.js     ← Test select   (test-select.ejs)
│   │   ├── MCQTestScreen.js        ← MCQ test      (test-mcq.ejs)
│   │   ├── SubjectiveTestScreen.js ← Video test    (test-subjective.ejs)
│   │   └── TestResultsScreen.js    ← Results       (test-results.ejs)
│   └── theme/
│       └── index.js                ← Design tokens (colors, spacing, etc.)
```

---

## Setup

### 1 — Configure the backend URL

Open `src/api/client.js` and set `BASE_URL` to match your machine:

| Scenario | Value |
|---|---|
| Android Emulator | `http://10.0.2.2:3000` |
| Physical Android (USB/WiFi) | `http://<YOUR_LAN_IP>:3000` |
| iOS Simulator | `http://localhost:3000` |

### 2 — Start the Node.js backend

```bash
# From the project root (B-tech_final_year_project/)
npm start
```

The backend now exposes **both**:
- `http://localhost:3000/`          → EJS web app (unchanged)  
- `http://localhost:3000/api/...`   → JSON API for React Native

### 3 — Install dependencies

```bash
cd MentalHealthApp
npm install
```

### 4 — Run the app

```bash
# Scan QR with Expo Go on your phone
npx expo start

# Or target a specific platform
npx expo start --android
npx expo start --ios
```

---

## API Endpoints (added to backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| GET  | `/api/auth/me` | Get current user |
| POST | `/api/auth/consent/accept` | Accept consent |
| GET  | `/api/dashboard` | Get user's tests |
| GET  | `/api/test/select` | Get test types |
| GET  | `/api/test/mcq/:testType` | Get MCQ questions |
| POST | `/api/test/mcq` | Submit MCQ answers |
| POST | `/api/test/skip-mcq` | Skip MCQ section |
| GET  | `/api/test/subjective/:testId` | Get subjective questions |
| POST | `/api/test/upload-video` | Upload video response |
| POST | `/api/test/complete-subjective` | Mark test complete |
| GET  | `/api/test/results/:testId` | Get test results |

---

## Screen Mapping

| EJS View | React Native Screen |
|---|---|
| `index.ejs` | `HomeScreen` |
| `login.ejs` | `LoginScreen` |
| `signup.ejs` | `SignupScreen` |
| `consent.ejs` | `ConsentScreen` |
| `dashboard.ejs` | `DashboardScreen` |
| `test-select.ejs` | `TestSelectScreen` |
| `test-mcq.ejs` | `MCQTestScreen` |
| `test-subjective.ejs` | `SubjectiveTestScreen` |
| `test-results.ejs` | `TestResultsScreen` |

---

## Notes

- **Session auth** — The app uses the same Express session cookie as the web app.  
  Axios is configured with `withCredentials: true` so cookies persist across requests.
- **Video recording** — Uses `expo-camera` for recording. Videos are uploaded to the same  
  `uploads/videos/<testType>/` directory used by the web app.
- **Offline** — No offline support; the app requires a live connection to the backend.
