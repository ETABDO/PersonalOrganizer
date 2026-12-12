# MyLife development plan and progress

## Product scope

MyLife is an Android-first, offline personal organizer built with React Native, Expo, TypeScript, Expo Router, and SQLite. Its four functional areas are notes, reminders, files, and personal finance. User data stays on device; there is no backend, external API, or account requirement. French and English, light/dark/system themes, local notifications, private file storage, and exportable local backups are part of the delivery scope.

## Delivery phases

| Phase | Scope | Status | Commit |
| --- | --- | --- | --- |
| 1 | Expo and TypeScript foundation, modular architecture, design system, themes, reusable UI, five-tab navigation, and a Home screen with clearly labeled demo data | In progress | — |
| 2 | SQLite dashboard data and complete Notes module | Pending | — |
| 3 | Reminders, calendar, repeat rules, and local notifications | Pending | — |
| 4 | Hierarchical folders, private file imports, file operations, and storage display | Pending | — |
| 5 | Finance transactions, MAD balance, filters, statistics, and charts | Pending | — |
| 6 | Global local search, complete French/English localization, and settings | Pending | — |
| 7 | Validated local archive export and restore, including imported files | Pending | — |
| 8 | Cross-phase validation, corrections, performance review, and Android APK build | Pending | — |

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

- The workspace initially contained only `.git`; there is no existing app source to preserve or extend.
- The local branch is an unborn `master` branch with no commits. The configured `origin` is `https://github.com/ETABDO/PersonalOrganizer.git`.
- GitHub is unreachable from this environment at present, so remote history inspection and pushes cannot be completed until network access is available.
- Node.js, npm, Java, and Android `adb` are installed. No connected Android device has been confirmed yet.
- No feature is marked complete until its implementation and relevant validation have been reviewed.

## Known issues

- Remote branch history and push availability are unverified because GitHub access failed.
- Android emulator/device rendering remains to be checked during Phase 1.
