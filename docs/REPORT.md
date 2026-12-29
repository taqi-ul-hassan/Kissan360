# Kissan360 · CSC336 semester project

## Proposal

**Research question.** Can a farmer in Punjab compare planting options before sowing and later reconcile those estimates with recorded expenses and sales? The project treats that question as a web application problem. The evidence for success is a repeatable walkthrough with persistent records, understandable calculations and private accounts. A high classifier score alone cannot establish that the farmer made a better decision.

**Scope.** Use the browser for farm records, seasonal planning, local weather, bookkeeping and equipment rental. Keep the application server responsible for permissions and calculations. Evaluate experimental predictions separately from the web workflows. Exclude payment settlement, legal land registration and automated agronomic prescriptions.

**Delivery approach.** Start with accounts and farm ownership. Add planning and ledger operations against the same farm identifier. Exercise requests involving multiple users through machinery bookings. Evaluate the models against withheld data and test the application with those services unavailable. Use [project status](../PROJECT_STATUS.md) for delivery and verification status.

## Reference study

[KissanAI at 3d0d4d3](https://github.com/msamiullah-ai/KissanAi/tree/3d0d4d3fbd40dae8e360b6c2ad2624c16353ca62) provided the comparison case. Its TypeScript dashboard separates recommendations, allocation, weather and explanations. Its FastAPI routes use SQLAlchemy models and Alembic migrations. The scoring utilities normalize inputs, apply thresholds and combine weighted factors. The yield predictor defines a linear regression wrapper. That wrapper alone gives no evidence of out-of-sample accuracy. The reference source served as a design study only.

Two issues in [recommendation_service.py](https://github.com/msamiullah-ai/KissanAi/blob/3d0d4d3fbd40dae8e360b6c2ad2624c16353ca62/backend/app/services/recommendation_service.py) motivate explicit acceptance checks. The profit calculation floors the result at zero. The summary adds estimates for alternatives that each assume the entire farm. Kissan360's design retains negative values and distinguishes alternative plans from acreage actually assigned. The reference AuthContext also stores a profile in browser storage. The session record in this project lets the server establish identity independently on each request.

## Software requirements specification

These are acceptance criteria. Consult the status file before treating any row as verified.

| ID | Actor and operation | Observable acceptance condition |
|---|---|---|
| A1 | Visitor creates an account and signs in | A refresh preserves the session. Signing out ends access. |
| A2 | Farmer edits a farm | Changes survive a new session. A different account cannot read or change it. |
| A3 | Farmer compares crops | Each result states its estimation method. Missing soil data never becomes a fictitious observation. |
| A4 | Farmer compares allocations | Assigned acres and investment stay within the supplied limits. A loss remains negative. |
| A5 | Farmer manages Khata | A sale increases the balance. An expense decreases it. A correction affects totals once. |
| A6 | Farmer checks weather and tasks | Forecasts identify stale or unavailable data. A completed task is distinguishable from an open one. |
| A7 | User compares mandi offers | The user can distinguish price dates and sources and compare equal quantities. |
| A8 | Owner lists equipment and evaluates requests | Two overlapping requests for the same machine cannot both become confirmed. |
| A9 | Administrator manages access | Ordinary accounts cannot change another user's status. |
| A10 | User submits an attachment | Invalid files fail. Private records do not become public through a guessed URL. |
| A11 | Instructor reproduces the experiment | Data origin, feature definitions, split, baseline and model version accompany metrics. |
| A12 | Operator restarts services | Database rows and retained files survive. Loss of prediction service leaves rules available. |

Quality goals include keyboard access, readable narrow-screen forms, explicit units, error recovery, bounded file size and no credentials in source control. Test these with separate accounts and disposable data. Never use identifiable production records for classroom evaluation.

## System architecture

```mermaid
flowchart LR
  B[React browser] -->|HTTP JSON and cookie| E[Express API]
  E -->|Prisma| P[(PostgreSQL)]
  E -->|metadata and file access| S[(File storage)]
  E -->|coordinates| W[Open-Meteo]
  E -->|features| M[FastAPI]
  D[Training datasets] --> T[Offline training]
  T --> A[(Model artifacts)]
  A --> M
```

The browser renders state while Express owns application decisions. A separate prediction process keeps Python dependencies outside the JavaScript runtime. It adds a network failure mode, so inference requires a timeout and a clear method label. The web app should remain useful when experiments are unavailable.

### Data flow for a planting decision

```mermaid
sequenceDiagram
  actor Farmer
  participant UI as React
  participant API as Express
  participant DB as PostgreSQL
  participant ML as FastAPI
  Farmer->>UI: Choose farm, season and budget
  UI->>API: Submit inputs with session cookie
  API->>DB: Resolve account and owned farm
  alt Valid inputs for an available model
    API->>ML: Send measured features
    ML-->>API: Return estimates
  else Insufficient inputs or unavailable service
    API->>API: Use transparent rules
  end
  API->>API: Compute costs, revenue and ranking
  API->>DB: Save plan snapshot
  API-->>UI: Return results and method
  UI-->>Farmer: Compare options
```

### Use cases

```mermaid
flowchart LR
  F[Farmer] --> P([Plan a crop])
  F --> K([Record a sale or expense])
  F --> T([Manage field work])
  F --> B([Request a booking])
  O[Machinery owner] --> L([List equipment])
  O --> C([Respond to a request])
  A[Administrator] --> M([Maintain prices])
  A --> U([Manage users])
  B --> R([View booking status])
  C --> R
```

### Entity relationships

[Prisma schema](../backend/prisma/schema.prisma) defines the physical columns. Each model has an identifier and timestamps. Setting stores independent configuration by unique key.

```mermaid
erDiagram
  User ||--o{ Session : holds
  User ||--o{ Farm : owns
  User ||--o{ Entry : records
  User ||--o{ Task : schedules
  User ||--o{ Plan : creates
  User ||--o{ Booking : requests
  User ||--o{ Review : writes
  User ||--o{ Machine : lists
  User ||--o{ Price : publishes
  User ||--o{ Notice : receives
  User ||--o{ Complaint : files
  User ||--o{ Upload : owns
  User ||--o{ Audit : acts
  Farm ||--o| Weather : caches
  Farm ||--o{ Entry : accounts
  Farm ||--o{ Task : organizes
  Farm ||--o{ Booking : needs
  Farm ||--o{ Plan : retains
  Machine ||--o{ Booking : serves
  Booking ||--o| Review : receives
```

Decimal amounts preserve two fractional digits in storage. Entry and Task dates use strings, so validation and consistent ISO formatting matter for sorting. Booking dates use database dates. A unique booking reference permits at most one review. Unique farm references provide one weather cache per farm. Foreign keys prove existence, but a farm ID and user ID on the same entry still require an ownership check. JSON fields simplify changing optional details and storing plan snapshots. They sacrifice database-level validation of nested values. Promote frequently queried fields to typed columns as reporting needs grow.

## Worked analysis

Consider a hypothetical two-acre plan at 1,500 kg per acre and PKR 150,000 total cost. Production is 3,000 kg. Break-even is PKR 50/kg. At PKR 45/kg, sales are PKR 135,000, profit is negative PKR 15,000 and ROI is −10%. With no investment, ROI has no defined denominator. With no output, a finite break-even selling price cannot recover a positive cost.

Suppose alternative A earns PKR 10,000 per acre and B earns PKR 6,000 per acre. Their two-acre alternatives earn PKR 20,000 and PKR 12,000 respectively. A 1.5-acre and 0.5-acre mix earns PKR 18,000. Adding the two alternatives would overstate that result by PKR 14,000. Allocation must also check the cost of each assigned fraction. Leave unaffordable land unassigned.

Market comparisons must use the same crop grade, date and quantity. At 1,000 kg, an extra PKR 2/kg is worth PKR 2,000. A PKR 3,000 increase in transport would erase that advantage. Record the transport charge once in the actual ledger. All figures here are classroom examples.

## Interpretation and further study

A classifier can reproduce dataset labels without proving field suitability. A regressor can track historical averages without predicting a particular farm. Report the evaluation split and baseline alongside the measured errors. Never treat rule scores as calibrated probabilities. Daily rainfall and cumulative seasonal rainfall are different features even when both use millimetres.

A follow-up study could recruit consenting farms across Punjab, document crop varieties and measurement windows, and hold out later seasons and unseen districts. Compare absolute yield errors by crop and district, log missing measurements, and test whether farmers understand method labels in both languages. Until then, the appropriate evidence is software behaviour and dataset-specific evaluation.

## Deployment exercise

For a future deployment, point the chosen domain's A record to the public reverse proxy and add AAAA only with working IPv6. Verify DNS resolution, issue a TLS certificate, and serve the frontend and API under one HTTPS origin. Keep database and inference ports private. Disable demo accounts, replace development settings and test a restore in an isolated environment. Check session cookies after proxy forwarding and confirm that unauthenticated requests cannot retrieve private records. This exercise does not imply a public deployment.

## Implementation findings

The [planner](../backend/planning.js) compares 11 crops and retains the five highest scores. The normalized rule score divides the weighted sum by the sum of weights. A supported classifier vote contributes 20% and the rules contribute 80% where a vote exists. An independent model yield can also produce a hybrid label. The profitability factor saturates at zero and one, while actual profit retains its sign. Scenarios vary revenue by 10% at fixed cost.

Allocation visits ranked options in order. It skips high-risk, loss-making, break-even and off-season options. Each crop can receive at most half the original area, subject to remaining land and cash. The engine rounds acreage down to hundredths. This greedy procedure can leave land unused and does not establish a globally optimal portfolio. The planner's rainfall and temperature flags are separate from the experimental daily risk endpoint. Both need local review before any field use.

### Model evaluation

The [rf-2 report](../ml-service/evaluation.json) supplies the figures below. The [data register](../datasets/README.md) explains source rights, units, cleaning and splits.

| Experiment | Held-out observations | Model result | Comparison |
|---|---:|---|---|
| Crop labels | 440 of 2,200 | 438 correct, 99.55% accuracy, 99.55% macro F1 | 4.55% majority accuracy |
| Pakistan national yield | 20 of 256 | MAE 185.62 kg/acre, RMSE 234.03 kg/acre | Historical crop mean MAE 1,775.79 kg/acre |

The classification split stratifies a single Indian dataset. The yield experiment trains through 2019 and tests 2020–2024 for four crops. Large differences between crops inflate pooled R². The pooled within-crop R² is approximately −6.02, indicating poor generalization within crops on this small holdout. Neither result establishes district-level accuracy. See the [API checks](API.md), [lecture map](CSC336.md), [walkthrough](MANUAL.md), [viva](VIVA.md) and [15-slide presentation](presentation.html) for assessment material.

