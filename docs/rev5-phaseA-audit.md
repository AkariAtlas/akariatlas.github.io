# Akari Atlas — Revision 5 · Phase A audit & feature-to-location map

Branch `redesign` · backup tag `backup-pre-rev5` + full tarball (Nov 28 2026). `main` untouched.

## Safety checks
| Check | Result |
|---|---|
| Preview storage isolation (`pvguard.js`) | ✅ every localStorage key prefixed `pv:`; one-way copy of live keys; live keys never written |
| Backend writes disabled | ✅ Apps Script `save/create/pair/claim` + Drive non-GET blocked via fetch/sendBeacon; no XMLHttpRequest in the codebase; 0 blocked calls on a cold load |
| Live app / main | ✅ untouched; all work in `src/` preview modules + `preview/` |

## Current architecture
- 27 bundled modules (esbuild, `build.sh` ORDER) + preview-only `pvguard, phasea, artint, rev3`; separate `splash.js`, `splashaudio.js`, `errlog.js`, `sw.js`.
- Current preview nav = **5 tabs** (Today · Explore · Plan · Money · Docs, from Rev 3). Rev 5 returns to **4 tabs** (Today · Plan · Explore · Wallet); Money + Docs fold into Wallet collections.
- Providers: Open‑Meteo (weather), Photon/Komoot (search), OSRM via routing.openstreetmap.de (foot/bike/car), TDX via Apps Script proxy (MRT, bus, TRA, YouBike), er‑api (currency), OSM tiles (Leaflet).
- **HSR live data: NOT implemented.** HSR appears only as links (thsrc.com.tw), distance advice and ticket tips. Must never be labelled “live”.

## Feature-to-location map (current → Rev 5)
| Feature | Code | Now | Rev 5 |
|---|---|---|---|
| Weather · next 3 days | app/features/net | Today card | Today header (now) + Plan day rows |
| Trip at a glance | app | Today | Today header (destination, dates, day X of Y) |
| Next stop / leave-by reminder | features | Today | **Today hero** (strongest priority) |
| Today mode | more | Today | Today (default view) |
| Emergency | app2/extras | Today | Today essentials “Help” + Wallet › Documents |
| Search anywhere | explore2 | Explore | Explore search header |
| Categories / interest filters | explore2/compare | Explore/Plan | Explore category chips (+ Plan filters) |
| Live transit here | live | Explore | Explore sheet + Today “Live arrivals” |
| Map, markers, route geometry | app/nav/itin | Explore/Plan | Explore map-first surface |
| Place details, save, add to day, booking links | explore2/wallet | Explore | Explore bottom sheet |
| Saved places | wallet/rev3 | Plan | Explore (saved layer) + Wallet › Tickets & Places |
| Day route, multiple days | itin/plan | Plan | Plan day-by-day journal |
| Suggest, PWD filter, nature/café/hobby days | compare/plan/sched | Plan | Plan › “Suggest” sheet |
| Imports: photo, PDF, Word, CSV, text, OCR | import/itin/extras | Plan | Plan › “Import” sheet |
| Drag-and-drop, auto-retime, anchors, undo, delete | dnd/itin/layout2/more | Plan | Plan timeline + edit sheet |
| Rain Plan B | itin/more | Plan | Plan day row action |
| Directions, voice navigation | nav/talk | Plan/Today | Today hero + Plan stop sheet |
| Tickets & bookings, offline tickets | wallet | Docs | Wallet › Tickets & Places |
| Cancellation alerts | wallet | Docs | Wallet › Tickets & Places + Today checklist |
| EasyCard | live/more | Money | Wallet › Tickets & Places + Today chip |
| Book-a-tour links | wallet | Docs | Wallet › Tickets & Places |
| Budget for two, spending log | app2 | Money | Wallet › Money + Today spending strip |
| Receipt scanning (OCR) | more | Money | Wallet › Money |
| Who owes whom | features | Money | Wallet › Money |
| Currencies & converter (offline cache) | app/net | Money | Wallet › Money |
| Tax refund tracker | app2/rev3 | Money | Wallet › Money |
| Savings | app2 | Money | Wallet › Money |
| Christmas gift planner | app2 | Money | Wallet › Shopping |
| Gundam & TCG price checker | app2 | Money | Wallet › Shopping |
| Passport / entry rules (visa) | rev3/extras | Docs | Wallet › Documents |
| My bookings (private) import | wallet/import | Docs | Wallet › Documents (+ Tickets) |
| Checklist, packing | features | Docs | Wallet › Documents + Today “Getting ready” |
| What to wear | wear | Plan/Today | Wallet › Documents + Today weather tip |
| Phrases, translator | talk/extras | Docs | Wallet › Documents |
| Official links | app2 | Docs | Wallet › Documents |
| Offline check, backups | more | Docs | Wallet › Documents › Settings |
| Memories | more | Docs | Wallet › Documents |
| Sync & settings, shared sync, device pairing | sync2/app | Docs | Wallet › Documents › Settings |
| My trips, trip sharing (QR) | trips/app2 | Docs | Wallet › Documents › Settings |
| Install guide, onboarding, a11y, self-test | onboard/guide/a11y/selftest | global | unchanged (global) |

Nothing is removed; each item gets one primary home plus shortcuts where useful.

## Open items for approval
1. 4-tab nav replaces the Rev 3 5-tab preview nav.
2. Muted text #6b706c → #5f6460 for AA contrast.
3. Loading scene integration into the app shell (scene exists as previews only).
