# Lab 9 notes: experiments and reflection answers

## Experiment A: safe and idempotent

| Send this | Prediction | What to expect / see |
|---|---|---|
| POST the same body twice. What does `meta.total` do? | Two new rows are created | `meta.total` goes up by 2. POST is not safe and not idempotent. |
| PUT the same body twice. Is the second answer different? | No | Same `200` and same data. PUT replaces everything, so the state after two sends is the same as after one. |
| GET the same student three times. Does anything change? | No | Same `200` and same data each time. GET is safe and idempotent. |

Fill the "see" column with your own Postman results before handing in.

## Experiment B: break it on purpose

| Request | Status | Why |
|---|---|---|
| `GET /students/99999` | 404 | Route model binding finds no row. |
| POST with `"faculty": "Medicine"` | 422 | `Rule::in(Student::FACULTIES)` fails. |
| POST with `"classYear": "abc"` | 422 | The `integer` rule fails. |
| PUT without `quote` | 422 | PUT makes every field `required`. |
| PATCH with only `{ "quote": "New" }` | 200 | PATCH uses `sometimes`, so only sent fields are validated. |

Without the `Accept: application/json` header, an invalid POST gets a redirect to an HTML page instead of a JSON 422.

## Reflection questions

1. **Verbs.** POST creates (201), GET reads (200), PUT replaces (200), PATCH changes some fields (200), DELETE removes (204). GET is safe; GET, PUT and DELETE are idempotent; PATCH depends on the change; POST is neither. DELETE is idempotent because the server ends in the same state after one or ten sends (the student is gone), even though the second answer is 404.

2. **422, not 500.** A bad request is the client's mistake: the request is understood but the data is invalid, so the client is at fault and gets 4xx. A 500 means our code failed, which is the server's fault, and a bad request must never cause it. A 502 means another service (Cloudinary) failed.

3. **Whitelist and tie-breaker.** A value from the URL must never go straight into `orderBy()`, because that would let a client choose any column or inject unexpected input, so `sort` is checked against a fixed list. `orderBy('id')` after `orderBy('name')` breaks ties: without it, students with equal names can swap places between pages, so one appears twice and another never.

4. **Server-side filter and paging.** The server can use the database to search and sort, and send only one page plus the total. With 8,000 students, the old page would download them all to show 6 cards, wasting bandwidth, memory and time.

5. **Integration test.** A Postman test sends a real request through the route, controller, validation, Eloquent and MySQL and checks the real answer, so it tests the pieces working together. Lab 8's unit tests check one piece alone with fakes, which is fast and precise about where a bug is, but they don't prove the pieces fit together.

6. **Upload at the backend, delete the old image last.** Uploading at the backend keeps the secret key on the server, lets Laravel refuse bad files, and leaves nothing behind if saving fails. Deleting the old image last means a failure halfway never leaves a student without a photo.
