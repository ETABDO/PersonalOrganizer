# MyLife development plan and progress

## Product scope

MyLife is an Android-first, offline personal organizer built with React Native, Expo, TypeScript, Expo Router, and SQLite. Its four functional areas are notes, reminders, files, and personal finance. User data stays on device; there is no backend, external API, or account requirement. French and English, light/dark/system themes, local notifications, private file storage, and exportable local backups are part of the delivery scope.

## Delivery phases

| Phase | Scope | Status | Commit |
| --- | --- | --- | --- |
| 1 | Expo and TypeScript foundation, modular architecture, design system, themes, reusable UI, five-tab navigation, and a Home screen with clearly labeled demo data | In progress; Android visual review remains | `2eb7ab3` (`chore: initialize project structure`) |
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

- The workspace initially contained only `.git`; there was no application source to preserve or extend.
- Git now reports `main` at `2eb7ab3`, matching `origin/main` on `https://github.com/ETABDO/PersonalOrganizer.git`. The working tree contains follow-up UI, asset, security, and progress edits that are not part of that commit.
- The Expo SDK 58 project, modular routes, reusable design primitives, theme toggle, five navigation tabs, and clearly labeled Home preview are implemented locally.
- TypeScript validation, Expo lint, the Expo dependency check, and the Android JavaScript bundle have passed.
- A scoped npm override keeps Expo fingerprint on patched `minimatch` 11.0.12; `npm audit` reports zero vulnerabilities.
- Node.js, npm, Java, and Android `adb` are installed. Android emulator profiles are configured, but the available emulator reports insufficient disk space and `adb` cannot initialize its user folder in the current sandbox. The required on-device visual inspection has not happened.
- Remote refs were read successfully and `origin/main` matches the current commit. No follow-up commit or push was made.
- `.git` is read-only in this environment, so staging and follow-up commits are unavailable here.
- No feature is marked complete until its implementation and relevant validation have been reviewed.

## Known issues

- Phase 1 remains in progress until its Android rendering and visual corrections can be checked on a real device or emulator.
- Phase 1 follow-up edits need a reviewed feature commit after Android inspection; this environment currently denies writes under `.git`.
