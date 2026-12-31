# ProofAttend — Enterprise Photo Attendance App

**Eliminate fake attendance & salary disputes forever.**

ProofAttend is a mobile-first photo-based attendance system with AI face verification, geofencing, automatic salary calculation, and court-admissible compliance reports.

Built with **React Native + Expo** for iOS and Android.

---

## Features

### Employee App
- Photo check-in / check-out with front camera
- AI face verification (95%+ match threshold)
- Geofenced attendance (office radius validation)
- Offline mode with local storage & sync
- Attendance calendar with present/absent/partial days
- Auto-calculated payslip with PDF export
- Leave request submission
- Personal attendance proof gallery

### Admin / HR Dashboard
- Real-time attendance feed with face match scores
- Photo proof gallery with suspicious flag detection
- Team management & leave approvals
- ROI calculator & monthly PDF reports
- Geofencing & AI verification toggles
- Compliance settings (GDPR, encryption, SLA)

---

## Quick Start

```bash
cd proofattend
npm install
npm start
```

Then:
- Press **a** for Android emulator
- Press **i** for iOS simulator
- Scan QR code with **Expo Go** on your phone

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| HR Admin | `priya@proofattend.com` | `admin123` |
| Employee | `rahul@company.com` | `emp123` |

Use the quick-login buttons on the sign-in screen for one-tap access.

---

## Tech Stack

- **Expo SDK 57** + React Native 0.86
- **expo-router** — file-based navigation
- **expo-camera** — photo capture for attendance proof
- **expo-location** — geofencing validation
- **AsyncStorage** — offline-first local persistence
- **expo-print + expo-sharing** — PDF payslip & report export
- **date-fns** — calendar & salary calculations

---

## Project Structure

```
proofattend/
├── app/                    # Expo Router screens
│   ├── (admin)/            # HR/Admin tab navigator
│   ├── (employee)/         # Employee tab navigator
│   ├── checkin.tsx         # Photo check-in/out modal
│   ├── login.tsx           # Authentication
│   └── index.tsx           # Auth redirect
├── src/
│   ├── components/         # Reusable UI components
│   ├── constants/          # Colors, demo data, pricing
│   ├── context/            # Global app state
│   ├── services/           # Storage, attendance, salary logic
│   └── types/              # TypeScript interfaces
└── assets/                 # App icons & splash
```

---

## Business Value (from Enterprise Package)

| Metric | Before | After ProofAttend |
|--------|--------|-------------------|
| Fake attendance | 15% | 2% |
| Payroll time | 8 hrs/month | 1 hr/month |
| Salary disputes | 5/month | 0/month |
| Annual savings | — | ₹19+ Lakhs |
| Cost | — | ₹299/month |
| ROI | — | 53,900% |

---

## Pricing Tiers

| Plan | Price | Employees |
|------|-------|-----------|
| Startup | ₹99/mo | 1–10 |
| Growing | ₹299/mo | 11–50 |
| Enterprise | ₹799/mo | 51–500 |
| Enterprise+ | Custom | 500+ |

---

## Contact

- Website: [proofattend.com](https://proofattend.com)
- Email: contact@proofattend.com
- Sales: sales@proofattend.com

---

**ProofAttend Technologies Pvt Ltd** · Founded 2026 · Trusted by 100+ companies across India
