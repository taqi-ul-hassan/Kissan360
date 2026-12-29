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

Never treat estimated crop suitability as a validated probability. Data sources and measured results are in `datasets/README.md` and `ml-service/evaluation.json`.
