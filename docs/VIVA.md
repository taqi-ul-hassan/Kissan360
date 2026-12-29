# Viva practice · Kissan360

## Browser and HTTP

1. **What starts a web request?** The browser requests a URL, or JavaScript calls Fetch in response to an event.
2. **What are the three tiers?** React presents data, Express handles application logic and PostgreSQL stores records.
3. **Why keep FastAPI separate?** It lets Python load model libraries without embedding Python in the web server.
4. **How does a React route differ from an API route?** One chooses a screen. The other handles an HTTP request for data.
5. **Why use semantic elements?** They describe page structure to browsers and assistive technology.
6. **What does the viewport setting do?** It makes mobile browsers size the layout against the device width.
7. **How does border-box work?** The specified width includes padding and borders.
8. **When would you choose Grid over Flexbox?** Grid aligns rows and columns. Flexbox suits a single row or column.
9. **What is an event handler?** A function that responds to an action such as submitting a farm form.
10. **Why use JSON?** JavaScript and Python can both exchange structured data in this format.

## JavaScript and React

11. **Why use map?** It converts a collection of records into a collection of elements.
12. **What does filter do?** It returns only records that satisfy a condition.
13. **How can reduce help with Khata?** It can accumulate transaction amounts into a total.
14. **Why convert decimal strings before adding?** JavaScript can concatenate strings instead of summing amounts.
15. **What does await do?** It pauses the current async function until a promise settles.
16. **Does Fetch reject on HTTP 404?** Usually it returns a response. Check response.ok.
17. **What are props?** Inputs passed from a parent component to a child.
18. **What is state?** Information a component remembers between renders.
19. **Why use Context?** It shares values such as the current account across nested components.
20. **Why use an effect?** It synchronizes React with external systems such as a map or network request.

## Server and data

21. **What is middleware?** A function that can inspect a request, end it or pass control onward.
22. **How do 401 and 403 differ?** The first indicates missing valid authentication. The second indicates denied access.
23. **What does HttpOnly do?** It prevents page scripts from reading the cookie directly.
24. **Why expire sessions?** It limits how long a previously issued token remains usable.
25. **What does bcrypt store?** A salted password hash with a work factor.
26. **Why check ownership on the server?** A user can change the record ID in a request.
27. **What is CSRF?** A malicious site causes a browser to send an unintended authenticated request.
28. **What is XSS?** Untrusted content executes as script in the application origin.
29. **What is a foreign key?** It requires a referenced row to exist.
30. **Why use Decimal for amounts?** It stores exact base-ten values at a chosen scale.
31. **Why index farmId?** It improves retrieval of records belonging to one farm.
32. **Why is bookingId unique on Review?** It limits each booking to one review.
33. **Why can two availability checks race?** Both requests may read the same free slot before either commits.
34. **What is a migration?** A versioned change to database structure.
35. **What does a database transaction provide?** Related operations can succeed or roll back together.
36. **What is a drawback of JSON columns?** Nested values have fewer automatic relational constraints.

## Models and farm decisions

37. **What does a classifier predict?** A category, such as a crop label.
38. **What does a regressor predict?** A number, such as kilograms per acre.
39. **What is a random forest?** A collection of decision trees whose outputs combine into one prediction.
40. **Why withhold test data?** To assess performance on examples the model did not learn from.
41. **What is temporal leakage?** Future observations influence training for an earlier prediction.
42. **What is MAE?** The mean absolute prediction error in the target’s units.
43. **How does RMSE differ?** Squaring errors gives larger mistakes more influence before taking the square root.
44. **What does a confusion matrix show?** Counts of actual classes against predicted classes.
45. **Why use a baseline?** It shows whether training improves on a simpler estimate.
46. **Why avoid filling unknown nitrogen with zero?** Zero asserts a measurement the farmer never supplied.
47. **How do you calculate crop revenue?** Multiply kilograms per acre by acres and PKR per kilogram.
48. **When is ROI undefined?** When investment is zero.
49. **How do you prevent double-counting land?** Multiply each crop rate by its allocated area and check the sum of areas.
50. **Why validate locally?** Conditions on a Punjab farm can differ from the model's training examples.
