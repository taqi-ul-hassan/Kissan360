# REST API and integration checks

[OpenAPI 3.0.3](openapi.json) describes the Express application. Import the JSON into a local API client. Choose the development server at `http://127.0.0.1:4000/api` or use the frontend's same-origin `/api` proxy. The client must retain cookies. Use a single host throughout the flow. The model service supplies its own schema at `http://127.0.0.1:8000/openapi.json` when running locally.

## Request lifecycle

Express checks request size, rate and origin before processing changes. Use JSON for all mutations except multipart uploads. Include `{}` and a JSON content type on logout and deletion. In a browser, let Fetch generate multipart boundaries automatically. Multipart uploads require an Origin matching the request host.

The login and registration routes issue an HTTP-only `sid` cookie with a seven-day lifetime. The database holds its digest. A password reset uses a separate 15-minute token and revokes existing sessions on success. Authentication endpoints have a limit of 30 requests per 15 minutes. The general router has a limit of 300 per minute.

`GET /state` returns one snapshot. Signed-out clients receive public prices, notices, reviews and available machinery. Signed-in users also receive private records and booking requests relevant to them. Administrators receive user data, the latest 100 audit rows and an aggregate plan count. Prices are limited to the latest 1,000. As account volume grows, replace this shared read with paginated projections per screen.

Signed-in snapshots include personal notifications and machinery favorite IDs. Booking events create notifications transactionally. A state refresh creates a deduplicated reminder for unfinished tasks due within two days or overdue, using Pakistan calendar dates. Reminders appear when the user returns to the app, so they are not a background delivery service. Favorites and read states are scoped to the current account.

## Example session

From the frontend origin, with an existing farmer account signed in, run this JavaScript against a disposable database. It creates a farm and a plan. Use unique names if repeating it.

```js
async function send(path, body) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body)
  })
  if (!response.ok) throw Error(await response.text())
  return response.json()
}
const farm = await send('farms', {
  name: 'Course exercise', district: 'Lahore',
  acres: 2, soil: 'Loam', water: 'medium', ph: 7
})
const plan = await send('plans', {
  farmId: farm.id, season: 'Rabi', budget: 200000
})
console.table(plan.results)
```

Use the returned farm identifier for ledger, task, forecast and booking requests. A plan's whole-farm profit and its allocation profit have different denominators. Sum only the latter for a mixed plan. Missing observations prevent crop classification, but the independent yield model may still serve supported crops. Forecast requests may return an error message in a successful JSON response when neither the upstream service nor the cache is available.

## Test protocol

Use the [walkthrough](MANUAL.md) for the normal path. The following checks are a test plan. See [project status](../PROJECT_STATUS.md) for recorded outcomes.

| Check | Procedure | Expected observation |
|---|---|---|
| Access | Request private weather data after logout | HTTP 401 |
| Isolation | Read a different farmer's weather using a test farm ID | No weather payload |
| Validation | Submit a farm with negative acreage | HTTP 400 and no new farm |
| Recovery | Submit the same reset code twice | The second request fails |
| Fallback | Run a plan with the inference service stopped | Rules and illustrative inputs remain identifiable |
| Budget | Supply a tiny positive budget | Allocated cost stays within budget |
| Booking | Attempt to accept overlapping requests on one machine | At most one acceptance persists |
| Accounting | Complete a rental, then repeat the action | Only one linked machinery expense |
| Import | Upload a CSV with one invalid price | No partial import |
| File privacy | Attempt to read another account's receipt | No private bytes returned |
| Restart | Record a test farm ID, restart with the same volumes, sign back in | The same ID remains available |
| Export | Filter the ledger, download CSV and use browser print preview | Records agree with the intended scope |

When diagnosing failures, check HTTP status before parsing the response. Typical statuses include 400 for invalid input, 401 for a missing session, 403 for denied access, 404 for an absent row, 409 for conflicts, 415 for unsupported request types and 429 for throttling. Avoid logging credentials, tokens, financial data or file contents.
