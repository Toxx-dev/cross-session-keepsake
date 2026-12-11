# State

<!-- Copy this file to the root of your project as STATE.md, and keep it to these three
     headings. Everything the next session needs, and nothing it does not. -->

## State

What is true right now, in a few lines. Present tense — not a summary of the week, but what a
session needs in order to act correctly.

- The deploy is live; the rollback path is untested.
- The schema change is applied in staging and not yet in production.

## Open

What is in flight, and what is blocked on what.

- The billing migration — blocked on the vendor's sandbox credentials.
- The new sign-in screen — waiting on a decision about the copy.

## Next

One action, executable by someone who has never seen this project, and one line saying what
it is for.

  Next: add POST /webhook to server/routes.js, idempotent on event.id
  For:  so the vendor's retries stop double-billing a customer
