# SlotNow Lite - Shamma Men's Grooming & Studio

Mobile appointment booking app built with Expo, React Native, and TypeScript for the ITSemplera Solutions App Development Internship (Task 4 / Week 4).

- Intern: Kirtan Khanna
- Registration ID: ITSAD-B02-1002
- Repository: https://github.com/kirtankhannakhanna-ops/slotnow-lite-kirtan
- Demo Video (Google Drive): PASTE_YOUR_PUBLIC_GOOGLE_DRIVE_LINK_HERE

## Features Implemented
- Core: Bottom tabs (Book, My Bookings, Settings), nested Book stack with Ionicons, 5 services config, generateSlots with 9 tests, 7-day local date strip, form validation, double-tap protection, AsyncStorage persistence, Upcoming/Past tabs, cancel confirmation, overlap prevention.
- Advanced: Reschedule (excluding own old slot), Working Hours Editor (persisted, closeTime > openTime), Owner View (mark completed), Search, and Share summary.

## How My Slot Logic Works
generateSlots converts HH:MM times into minutes since midnight to avoid timezone and UTC shift bugs. If a day is closed, it returns an empty array. Otherwise it steps from openTime to closeTime by stepMin (default 30), keeps slots where start + durationMin <= closeTime, filters out slots before nowTime for today, and removes slots overlapping confirmed bookings using newStart < bookingEnd && newEnd > bookingStart while allowing touching slots.

## How to Run and Test
npm install
npm test
npm run typecheck
npx expo start

## Screenshots
- screenshots/services.png
- screenshots/slots.png
- screenshots/bookings.png
- screenshots/settings.png

## Tools and Help Used
Built with Expo, React Native, TypeScript, and tsx. AI assistance was used for scaffolding, TypeScript debugging, and drafting documentation; every file was reviewed, tested locally, and verified on Expo Go.
