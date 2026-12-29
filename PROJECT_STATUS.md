# Kissan360 implementation record

**Working development demo. Full production scope remains open.** Official main started at ec9e246. Original README title retained. Reference cloned separately and no source imported. KissanAI's backend recommendation service clips some losses. Our regression test requires negative profit to survive.

## Milestones and scope

| Brief sections | Delivered | Remaining work |
|---|---|---|
| 1–3, 20 | Original React and Express application, Prisma, FastAPI and 32-lecture map | Review course exercises with instructor |
| 4, 21 | bcrypt, expiring cookie sessions, ownership, admin controls, origin checks, reset and upload paths | Email verification, production SMTP, hardened recovery, comprehensive security review |
| 5 | Multiple farms, coordinates, map, ownership, crop and soil fields | Structured cultivation history, kanals, land photo galleries and soil snapshots |
| 6–10 | Eleven crops, weighted top five, hybrid classification, four modeled yields, signed profit, ROI, scenario comparison, conservative allocation | Validate inputs and assumptions locally, itemized cost modeling, district forecasts, expanded crop management |
| 11–13 | Open-Meteo and persisted cache, dated irrigation tasks, ledger, filters, printable reports, CSV, demonstration mandi data and imports | Automated irrigation reminders, validated live prices, alerts, favorites and more detailed seasonal comparisons |
| 14–16 | Owner approval, marketplace, dated requests, database overlap guard, completion expense, reviews, tasks, complaints, announcements, weights and audit | Availability calendars, recurring tasks, multi-image listings, richer notifications and moderation |
| 17–19 | PostgreSQL migration, local uploads, optional S3, responsive screens and Urdu switching | Full translation, deletion lifecycle, accessibility review, complete S3 verification |
| 22–24 | Six accounts, demonstration records, Compose files, manual startup and tests | Container execution, backup restoration drill, richer demo imagery, end-to-end export verification |
| 25–27 | README, API spec, diagrams, report, proposal, walkthrough, viva, HTML slides, metrics and reproducible training | Final academic acceptance and outstanding checks above |

## Execution evidence

- 4ef466f established repository safeguards. PostgreSQL initialized separately on port 55432. Prisma migration deployed and seed confirmed 396 demo quotes.
- 0ac1f01 added API, persistent sessions and farm records. Live Open-Meteo response observed. API restart retained seeded records.
- 59eac5b added ML. Two reproducible runs and one passing Python API test. See [evaluation](ml-service/evaluation.json) and [data limitations](datasets/README.md).
- c4007a2 connected the UI. Three Playwright tests passed in Chrome, including viewport checks, Urdu switching, session reload and farm, Khata, task and plan workflows.
- 9caf7bb added integration tests and packaging. Two Node tests passed covering losses, fallback, budget limits, registration, authorization, hybrid results, file isolation, booking conflicts, completion, review and suspension. Backend build and ESLint passed. Both npm production audits returned zero known vulnerabilities. Vite build passed with a large chunk warning.
- Academic materials include 50 viva answers and 14 HTML slides checked at 1280×720. See [API checks](docs/API.md) for further test cases. Docker unavailable locally. No public deployment attempted.

## Recheck after changes

Use the [README](README.md) setup and verification commands. Never put live secrets, uploads, database files, raw downloads or model binaries in Git. Use only sample information on this workstation.
