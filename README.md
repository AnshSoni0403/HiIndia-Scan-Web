# GOACON Web

Next.js web version of the GOACON-app (Expo/React Native) event check-in scanner.
Uses the same deployed server — no backend changes needed.

## Setup

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build      # note: ensure NODE_ENV is not set to "development" globally
npm start
```

## Configuration

`.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=https://server.hiindiaevents.com/api
```

## Pages (mirroring the mobile app screens)

| Route             | Mobile screen        |
| ----------------- | -------------------- |
| `/`               | SplashScreen + Homepage dashboard |
| `/login`          | Loginpage (Scan User / Event Partner) |
| `/signup`         | SignUpPage (signup code + country code) |
| `/events`         | Events list (share / details / users) |
| `/events/details` | ViewEventDetails     |
| `/events/users`   | ManageScanUsers (Event Partner only) |
| `/participants`   | Participants scan counts + pagination |
| `/scanner`        | ScannerDev (camera QR scanner, html5-qrcode) |
| `/scan-result`    | ScanResult (check-in / remove scan, tickets, access control, duplicate beep) |

## Notes

- Auth state is kept in `localStorage` (`_id`, `role`, `token`, `selectedEventPartner`), same keys as the app's AsyncStorage.
- The camera scanner requires HTTPS (or localhost) — browsers block camera access on plain HTTP.
- The duplicate-scan beep plays `https://server.hiindiaevents.com/uploads/beep.mp3`, same as the app.
