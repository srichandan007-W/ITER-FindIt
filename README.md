# ITER FindIt

Campus-exclusive lost-and-found web application prototype for students at ITER, Bhubaneswar, Odisha.

## Features

- **Public pages**: Landing page, Explore directory (keyword search, lost/found tabs, category/location/date filters, sorting, pagination, mobile filter drawer), Item Details, How It Works, Privacy Information, and custom 404.
- **Demo Authentication**: Login and Student Registration with React Hook Form + Zod validation. Passwords are never saved to `localStorage`.
- **Reporting Workflows**: Dedicated Report Lost and Report Found forms with drag-and-drop image previews (locally stored in browser), custody status options, and private verification questions.
- **Simulated Matching**: Heuristic attribute matching comparing opposite reports by category, color, brand, nearby campus locations, and dates (explicitly labeled as demo scores).
- **Ownership Claims**: Private verification answer submission, visual claim timeline, explicit demo review controls (approve, reject, cancel, confirm return).
- **Student & Admin Consoles**: Dashboard, My Reports management, Notifications center, Profile preferences, and a local Admin Prototype console.

## Architecture

- `src/services/` isolates all `localStorage` persistence behind API-ready service modules (`authService`, `itemService`, `claimService`, `notificationService`, `adminService`) so they can be replaced cleanly with Flask REST API calls.
- `src/utils/matching.ts` contains pure filtering, sorting, matching, and state-transition helpers covered by unit tests in `src/utils/matching.test.ts`.

## Scripts

```bash
npm install
npm run dev
npm run build
npx tsx --test src/utils/matching.test.ts
```

## Prototype Notice

All listings, accounts, matches, notifications, and admin actions run locally in the browser with demonstration data.
