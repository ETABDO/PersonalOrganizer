# MyLife

MyLife is an Android-first personal organizer. It is being built in phases with React Native, Expo, TypeScript, Expo Router, and local storage. The planned product works offline and keeps user data on the device.

## Run locally

```bash
npm install
npm start
```

Use the Expo CLI to open the app on an Android emulator or device. The project currently contains the Phase 1 navigation and dashboard preview. Dashboard figures are sample content and are not persisted or connected to personal data yet.

## Current status

Phase 1 provides the design system, light and dark themes, reusable UI, five-tab navigation, and the Home preview. Notes, Reminders, Files, and Finance currently show clearly labeled placeholders for their planned phases; they are not functional modules yet. The next milestone is to inspect the app on an Android device or emulator and finish Phase 1 visual corrections before starting the Notes implementation.

## Validate

```bash
npm run typecheck
npm run lint
```

See [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md) for the phase plan, current status, and known constraints.
