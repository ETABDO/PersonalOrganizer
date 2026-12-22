# MyLife development plan and progress

## Product scope

MyLife is an Android-first, offline personal organizer built with React Native, Expo, TypeScript, Expo Router, and SQLite. Its four functional areas are notes, reminders, files, and personal finance. User data stays on device; there is no backend, external API, or account requirement. French and English, light/dark/system themes, local notifications, private file storage, and exportable local backups are part of the delivery scope.

## Delivery phases

| Phase | Scope | Status | Commit |
| --- | --- | --- | --- |
| 1 | Expo and TypeScript foundation, modular architecture, design system, themes, reusable UI, five-tab navigation, and a Home screen with clearly labeled demo data | Complete; Android light/dark rendering and navigation safe area reviewed | `a8ae0d6` (`fix: respect Android tab navigation safe area`) |
| 2 | SQLite dashboard data and complete Notes module | Implemented; static checks and Android bundle export pass; emulator screen review pending | `4401323` (`feat: add offline SQLite notes module`) |
| 3 | Reminders, calendar, repeat rules, and local notifications | Implemented; static checks and Android bundle export pass; emulator screen review pending | `3048b1b` (`feat: add calendar reminders and local notifications`) |
| 4 | Hierarchical folders, private file imports, file operations, and storage display | Implemented; static checks and Android bundle export pass; emulator screen review pending | `49bfaf0` (`feat: add private file and folder management`) |
| 5 | Finance transactions, MAD balance, filters, statistics, and charts | Implemented; static checks, audit, and Android bundle export pass; emulator screen review pending | `3eda32a` (`feat: add MAD finance tracking and charts`) |
| 6 | Global local search, complete French/English localization, and settings | Search and persisted settings implemented; localization across module screens remains incomplete | `d9479dd`, `b1845a1` |
| 7 | Validated local archive export and restore, including imported files | Implemented; TypeScript, lint, and Android bundle export pass; on-device restore review pending | `a7b91e2` |
| 8 | Cross-phase validation, corrections, performance review, and Android APK build | TypeScript, lint, Expo Doctor (20/20), and Android bundle export pass; device review and APK build pending | `e273bd1`, `8ccdab0` |

## Phase 1 implementation plan

1. Confirm the local toolchain, Git state, and available Android target.
2. Initialize an Expo managed application with TypeScript and Expo Router, using versions compatible with the installed Expo SDK.
3. Create modular route, component, theme, localization, service, database, and feature directories so later phases have clear boundaries.
4. Centralize colors, typography, spacing, radii, elevations, and semantic theme tokens; implement light and dark palettes from the specification.
5. Add reusable buttons, cards, section headers, search/input primitives, empty states, and icon conventions.
6. Build a responsive five-tab shell and a deliberate Home dashboard hierarchy. Demo content must be identified as sample data and kept separate from future persisted data.
7. Start the app and inspect Android rendering when an emulator or device is available; address safe-area, system-bar, overflow, and spacing issues.
8. Review the phase diff and record validation and commit details before beginning Phase 2.

## Design and data decisions

- Use the specified indigo palette (`#4F46E5` light, `#818CF8` dark) with restrained semantic success, warning, and danger colors.
- Use approximately 20 px page gutters, 24 px section spacing, 12–16 px component gaps, 18–22 px large-card radii, and consistent button/input heights.
- Keep presentation components separate from feature logic, SQLite repositories, and device services.
- Model future SQLite entities for notes, reminders, folders, files, transactions, and settings with migrations, indexes, parameterized queries, and explicit relationships.
- Store money in integer minor units and derive the global balance from opening balance plus income minus expenses.
- Copy imported files into app-private storage with unique internal names; backups must include file contents, not just paths.
- Treat permissions, errors, loading, empty, destructive-confirmation, and unavailable-device-capability states as first-class flows.

## Current status and known constraints

- The workspace initially contained only `.git`; there was no application source to preserve or extend.
- Git remote: `origin` is `https://github.com/ETABDO/PersonalOrganizer.git`; work is tracked on `main`.
- The Expo SDK 58 project, modular routes, reusable design primitives, theme toggle, five navigation tabs, and clearly labeled Home preview are implemented locally.
- TypeScript validation, Expo lint, the Expo dependency check, and the Android JavaScript bundle have passed.
- A scoped npm override keeps Expo fingerprint on patched `minimatch` 11.0.12; `npm audit` reports zero vulnerabilities. A separate override updates plist to 5.2.2; npm audit reports zero vulnerabilities.
- Node.js, npm, Java, and Android `adb` are installed. Android emulator rendering has been reviewed in light and dark themes, and all five tabs were opened.
- TypeScript validation, Expo lint, Expo dependency check, Android JavaScript bundle export, and npm audit passed during Phase 1; npm audit reported zero vulnerabilities.
- Android tab navigation now includes the device bottom safe area. Notes, Reminders, Files, and Finance are implemented; runtime review on the current emulator remains pending.
- Phase 1 safe-area correction was committed and pushed as `a8ae0d6`.
- Phase 2 adds versioned SQLite schema migrations, local note create/edit/delete, pinning, category filters, text search, and live Home note count/recent note data. TypeScript, lint, and Android bundle export pass. Emulator UI review remains outstanding because Expo Go did not install on the current emulator.
- Phase 3 adds a local reminder list, a weekly calendar strip, date/time selection, daily/weekly/monthly repeats, completion, deletion, and scheduled device notifications. Recurring notifications start on the next matching occurrence; monthly reminders use days 1-28. TypeScript, lint, and Android bundle export pass; emulator UI review remains outstanding.

- Phase 4 adds hierarchical folders, private document imports, local preview, rename, move, delete, and storage usage display. TypeScript, lint, npm audit, and Android bundle export pass; emulator UI review remains outstanding.
- Phase 5 adds MAD income/expense transactions, a calculated balance and opening balance, month/type filters, category spending bars, and live finance data on Home. Amounts are stored as integer centimes. TypeScript, lint, npm audit, and Android bundle export pass; emulator UI review remains outstanding.
- Phase 6 adds local global search for notes, reminders, files/folders, and transactions. Settings persist system/light/dark theme and English/French language choice in SQLite. French translations cover common shared labels, tabs, and Home date/greeting; some module copy, placeholders, accessibility labels, and alerts remain English.
- Phase 7 adds JSON backup export through the system share sheet and restore with replacement confirmation. Archives include private file contents as base64 and validate their format before restore. TypeScript, lint, and Android bundle export pass; runtime backup/restore review remains outstanding.
- Phase 8 aligns dependencies to Expo SDK 58 and passes `expo-doctor` (20/20), TypeScript, lint, and Android bundle export. An APK build and runtime review remain outstanding.
## Known issues

- Expo Go installation did not finish on the current emulator, so runtime and notification delivery remain unverified. Verify Notes and Reminders on a compatible Expo Go or development build before marking these phases complete.
