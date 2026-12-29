# Improvement status

Baseline is commit `0554fbb` on `main`, with a clean working tree. Existing PostgreSQL data and private configuration are retained. The application is a development demo, with the gaps recorded in `PROJECT_STATUS.md`.

| Area | Audit finding | Status |
| --- | --- | --- |
| Interface | Main application remains concentrated in one large component. Mobile and partial Urdu support exist. | Landing and dashboard improved, three browser tests passed. Full modularization, dark theme and complete translation remain open. |
| Predictions | Classifier is experimental Indian data. Yield model covers four crops with national data through 2024. | Added local model initialization, per-crop validation, baselines and warnings. District data and locally validated predictions remain open. |
| Security and storage | Profile image ownership, failed upload cleanup, farm deletion and booking checks required fixes. | Fixed and two focused backend tests passed. S3 and storage lifecycle still need verification. |
| Database | Existing PostgreSQL uses a persistent local cluster and booking exclusion constraint. | Existing schema validated. No migration was needed. Backup restoration remains untested. |
| Deployment | Docker is unavailable on the current host. | Services restarted independently. Compose remains untested. |
| Documentation | Existing report, lecture mapping and presentation require updates. | Updated report and expanded presentation to 15 slides. Full documentation review remains open. |

The district planner uses the most recent nonfuture market quote for the farm's district, showing its source and date. Demonstration quotes remain explicitly labelled. The previous-year baseline outperforms the yield forest on the 2020–2024 test period. Within-crop R² is approximately −6.02 and does not support farm-level accuracy claims.

Verification after changes includes three Playwright tests, two API integration tests, two focused backend tests, one ML test, ESLint and Prisma schema validation. Frontend production build succeeds with a large bundle warning. The requested complete redesign, full set of workflows, comprehensive screenshots, Docker testing, and complete localization remain unfinished.

## Subsequent improvements

- Added persistent light/dark preference, accessible theme toggle and print-safe styling. Extracted map and chart components, with the map loaded separately. The main component and 961 KB JavaScript chunk still need further splitting.
- Expanded Urdu for public pages and common workflows. Dynamic model explanations, some forms and dashboard text remain in English.
- Added user-scoped machinery favorites and booking and task notifications, including read controls and reminder deduplication. Task reminders are generated when a user loads their state, rather than delivered in the background.
- Applied additive migration `202612290002_notifications`. Five browser tests, three API integration tests, backend lint and Prisma validation passed. The frontend production build passed with a bundle-size warning. A mobile dark Urdu screenshot is in `docs/screenshots/mobile-urdu-dark.png`.
- The full scope remains open, including recurring tasks, image galleries, full Urdu, a complete modular frontend, complete security and accessibility review, backup restoration and Docker verification. See the milestone table above for other gaps.

## Cinematic, voice and video work

- `/presentation` provides a user-triggered player, subtitle tracks, skip and replay, plus an opt-in first-visit setting. A 77-second Urdu-narrated visual edit is included. It uses the supplied portrait and three fictional farmer roles. Camera movement and synthetic Urdu voices are present, while facial lip synchronization remains unavailable on this host. The supplied English test recording stays private. Subtitle timings are a production proposal and have not been validated against a finished film.
- Saathi uses browser speech where available and offers typed input. Responses are limited to stored farm, weather, market and planning data. A Khata entry requires explicit confirmation. Recognition and text-to-speech depend on the browser and installed voices.
- Crop video reports use administrator review, with no automated diagnosis. The learning center is configurable and starts empty pending licensed videos. Consultation design is documentation only. Machinery supports a single demonstration video. More extensive review, video lifecycle tools, recordings and expert consultations remain open.

The video milestone uses additive migration `202612290003_crop_reports`. A generated test clip verified actual intro playback and replay. All 10 frontend browser tests and all 4 backend integration tests passed after integration. The video test covers valid MP4 and WebM, duration and content rejection, access checks, range playback, administrator review and machinery video ownership. The frontend production build passed. The captioned introduction is now included with the supplied presenter identity. A recorded voiceover and licensed library material remain unavailable. Docker remains untested on this host.

Never treat estimated crop suitability as a validated probability. Data sources and measured results are in `datasets/README.md` and `ml-service/evaluation.json`.



