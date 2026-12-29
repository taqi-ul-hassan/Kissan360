# Kissan360

A CSC336 semester project for planning crops, keeping farm accounts and arranging equipment rentals in Pakistan. This is a **classroom demonstration** (local, or hosted per [DEPLOY.md](DEPLOY.md)). All seeded people, farms, machines and prices are fictional synthetic demo data. Prices and agronomic assumptions are illustrative. Do not rely on them for financial or planting decisions.

[Walkthrough](docs/MANUAL.md) · [API](docs/API.md) · [Report and diagrams](docs/REPORT.md) · [Lecture map](docs/CSC336.md) · [Viva](docs/VIVA.md) · [Presentation](docs/presentation.html) · [Progress and limits](PROJECT_STATUS.md)

The application includes a [presentation mode](http://127.0.0.1:5173/presentation) and a proposed [cinematic production package](docs/CINEMATIC_PRODUCTION.md). Place an authorized MP4 at `frontend/public/media/kissan360-intro.mp4` or configure `VITE_INTRO_VIDEO_URL` at build time. A 77-second Urdu-narrated visual edit is included, using the supplied presenter portrait, generated farmer and presenter scenes, and captured application screens. The narration uses synthetic Urdu voices. A revised ~80-second edit with locked-off static dashboard screens (no camera shake), stabilized people footage and burned-in Urdu subtitles has been prepared to replace `frontend/public/media/kissan360-intro.mp4`. Facial lip synchronization is **not** yet achieved: a local Wav2Lip attempt failed its quality check (static or smeared mouth), so the people still do not visibly speak the lines — filming the speakers on a tripod remains the recommended route. First-visit presentation is optional through `VITE_INTRO_FIRST_VISIT=true`.

Saathi supports typed input and browser speech features when available. It can use saved farm, price and plan information and prepare a Khata draft. Confirm all fields before saving. Crop video reports go to an administrator for review. They are not automated diagnoses. The [learning center](docs/video-library.md) starts with no media until licensed material is added. [Consultation design](docs/consultations.md) is documentation for future work and does not provide calls.

## Explore the demo

1. Sign in as farmer1@example.test. Open My farms, check the selected district and inspect the weather.
2. Compare a Rabi plan against recorded Digital Khata transactions. A crop's projected profit uses the whole farm. The allocation summary only counts each crop's assigned area. Costs are aggregate assumptions in PKR per acre.
3. Request machinery. Use another browser profile to sign in as its owner, accept the booking and mark it complete. Check the farmer's pending expense.
4. Open the admin account to review users, weights, model information or market quotes. Import CSV columns market,crop,price,date,source with dates YYYY-MM-DD and PKR/kg.

| Role | Development accounts |
| --- | --- |
| Farmer | farmer1@example.test … farmer18@example.test (18 fictional farmers across Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan, Gilgit-Baltistan and Azad Kashmir) |
| Owner | owner1@example.test … owner12@example.test (12 fictional machinery owners, 20 machine listings) |
| Administrator | admin@example.test |

All seed accounts use **DEMO_PASSWORD** from the private backend/.env for manual setup or root .env for Compose. The seed only runs on an empty database. Changing the environment variable later does not change saved passwords. Never reuse the demo password. No credentials belong in Git.

## Start on the configured Windows workstation

When the services are stopped, open PowerShell here and run `node dev.mjs`. The runner checks for the existing project-local PostgreSQL cluster, launches the API and Vite, and starts the ML service when the virtual environment exists. Keep the terminal open. Avoid starting duplicate servers.

- UI [127.0.0.1:5173](http://127.0.0.1:5173)
- Express [health](http://127.0.0.1:4000/api/health)
- FastAPI [health](http://127.0.0.1:8000/health) and [schema](http://127.0.0.1:8000/docs)

The local database uses loopback port 55432 and storage/pgdata. The bundled Windows PostgreSQL distribution is for development. Keep private data outside synced folders in real deployments.

## Fresh setup with Docker Compose

Use Node 24 to generate private development settings once. From the repository root run

```sh
node setup.mjs
docker compose up --build
```

Open [localhost:8080](http://localhost:8080). Nginx preserves the Host and routes /api to Express. PostgreSQL 17 and uploads use named volumes. The ML service reads a bind mount. A clean clone starts in rule mode. To acquire and train the experimental models after reviewing the [dataset terms](datasets/README.md), run

```sh
docker compose exec ml python ../datasets/acquire.py
docker compose exec ml python train.py
docker compose restart ml
```

Check the ML health response for trained=true. Keep the models directory private. Never load an untrusted Joblib file. Compose is a development configuration and has not been executed on the original Windows host.

## Manual setup from a clean clone

Use Node 24, npm, PostgreSQL with btree_gist available and Python 3.12. Create an empty PostgreSQL database for this application. Run `node setup.mjs` and set DATABASE_URL in backend/.env to your own connection string. Allow the migration role to install btree_gist or have the database administrator preinstall it. From the repository root run

```sh
cd backend
npm ci
npm run build
npx prisma migrate deploy
node seed.js
cd ../frontend
npm ci
npm run build
cd ..
```

For ML, create a virtual environment with `python -m venv ml-service/.venv`, activate it and follow [acquisition and training](datasets/README.md) through the test step. Then run `node dev.mjs` from the repository root. For independent services use `npm start` in backend, `npm run dev -- --host 127.0.0.1` in frontend, and `python -m uvicorn main:app` inside ml-service with its environment activated. Set API_TARGET for the Vite proxy or ML_URL for Express if changing ports.

## Verification

With the local demo running and trained, run `node --test tests/api.mjs tests/notifications.mjs` from root, `npm run lint` in backend, `npm test` in frontend with Chrome installed and `python -m unittest` in the activated ml-service environment. Use only a disposable demo database. Integration tests create temporary records, use administrator actions and retain audit events. The browser tests default to Chrome. Set BROWSER_CHANNEL or APP_URL to customize. The backend build regenerates Prisma, so stop the API before running it on Windows.

## Architecture and operations

React, React Router, Tailwind, Leaflet and Recharts call a same-origin Express API. Prisma stores users, sessions, farm records, price quotes and bookings in PostgreSQL. An exclusion constraint guards overlapping bookings. Uploaded files live in storage/ by default. For private S3-compatible storage set S3_BUCKET, S3_ENDPOINT, AWS_REGION and supply credentials via the SDK environment or workload role. The application proxies downloads. Keep the bucket private.

Production work requires a separate deployment configuration. Use a maintained PostgreSQL server and a restricted runtime role. Apply migrations separately, omit seed.js, set NODE_ENV=production and serve the UI and API together over HTTPS. Configure DNS A/AAAA records for your TLS proxy, preserve Host, isolate database and ML ports, restrict proxy access and configure SMTP_URL and MAIL_FROM. LOCAL_RESET=true exposes reset tokens in the response and must only be used on an isolated local demo. Protect the local .env files and exclude database, model and upload paths from synchronization. Complete the security review and open items in PROJECT_STATUS.md before using real farmer data.

With Compose, run `sh backup.sh` for a private PostgreSQL dump, copy the uploads volume and model directory separately and encrypt all backups. Run `sh restore.sh storage/backups/FILE.dump` to restore into a separate database. Verify record counts, files and model version before switching the connection. Test restoration regularly. Do not remove named volumes when restarting.

## Sources

Original implementation inspired by [KissanAI](https://github.com/msamiullah-ai/KissanAi) and aligned to [CSC336](https://cuinotes.com/web-technologies/). Weather from [Open-Meteo](https://open-meteo.com/), maps from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Review provider terms before deployment. See the [dataset register](datasets/README.md) and [measured evaluation](ml-service/evaluation.json) for coverage, licensing and limitations.


