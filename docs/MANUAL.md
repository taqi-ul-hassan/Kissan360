# Classroom walkthrough

Start the services using the [setup guide](../README.md). Use separate browser profiles for the farmer and machinery owner. Tabs in one profile usually share the same session. Keep this exercise on a development database.

## Farmer

1. Choose **Register** and select the farmer role. Use a unique email and a password of at least eight characters. A successful sign-in gives the browser a session. Use **Logout** before handing over a shared device.
2. In **My farms**, open **Add farm**. For a practice record, use Punjab, Lahore, two acres, Loam, pH 7 and medium water. Enter exact coordinates only if appropriate. Save and reload. These are example inputs for the exercise.
3. In **Crop planner**, create a Rabi plan with a PKR 200,000 budget. Leave optional soil values blank on the first run. Open the result and compare scores, risk and expected profit. Check the method and explanation for each crop. Even without a classifier result, a supported yield model may make a row hybrid. A demonstration price is an assumption. The allocation may leave some land unused.
4. In **Weather**, select the farm. Check the update time before interpreting the forecast. If no coordinates exist for a district, edit the farm and enter latitude and longitude. A cached forecast can be old. Consult local advice before changing irrigation.
5. In **Calendar**, create a high-priority field inspection with a due date. Mark it complete after the visit. Use **Reopen** to undo completion.
6. In **Digital Khata**, add a PKR 4,000 seed expense and a PKR 11,000 sale. Enter positive amounts, choosing the correct transaction type. The net change should be PKR 7,000. A pending sale does not establish receipt of cash. Review payment status separately.
7. In **Mandi prices**, search for one crop. Enter kilograms and a transport charge for the trip. Compare offers with equivalent dates and quality. Update transport for each route as necessary. A maund on this screen means 40 kg.
8. On list screens use **Search** to narrow results. **PDF** opens browser printing. Choose Save as PDF where available. **CSV** downloads the displayed records. Treat exports as private and inspect the columns before using them for accounts.
9. Use the language control to switch the available translations. Some English labels may remain. **Profile** supports profile changes and complaints. Changing a password requires the current password and ends active sessions.

## Equipment rental

An owner enters the district and rate in **Machinery** and chooses a billing unit. An administrator verifies the owner in **Administration**. From the farmer profile, select a different account's machine and choose **Request booking**. Select a farm, enter the occupied date range and specify the billable units. Dates reserve the interval. Units determine the amount. For example, three billed hours at PKR 2,000 per hour cost PKR 6,000.

In **Bookings**, the renter can cancel a pending request. The owner may accept or reject it. After the work, the owner chooses **Complete**. Check the renter's ledger for the pending machinery expense before adding any manual transaction. The renter can review a completed job. The application records status without transferring money.

## Administration and recovery

Review accounts in **Administration**. Changes to access or verification end the target user's sessions. Verify only an owner you intend to approve. Record the current scoring weights before experimenting. The default weights for soil, season, weather, water, budget, profit and risk are 15, 25, 10, 15, 15, 15 and 5 respectively. Use positive values. Their sum normalizes the weighted score. **Model details** requires a running model service and available artifacts.

For an administrator's price import, use a CSV header of `market,crop,price,date,source`. Enter price in PKR per kg. Use ISO dates such as 2026-01-15 and identify demonstration rows in the source field. Check the list for duplicates before repeating an import.

For a forgotten password, request a reset and use the code within 15 minutes. A configured mail connection delivers the code. A local test server can return a development token only when explicitly enabled. Keep that option disabled on shared systems. A successful reset invalidates earlier sessions.

## Presenting the exercise

Open [presentation.html](presentation.html) from a local checkout in a browser. Use the left and right arrow keys to navigate, Home and End to jump, and the browser's full-screen mode for projection. Print in landscape with backgrounds enabled for a handout. The cover uses the project's farmland illustration. The worked calculations appear in the [academic report](REPORT.md). The slides and walkthrough describe a classroom demonstration, with [verification results](../PROJECT_STATUS.md) tracked separately.

