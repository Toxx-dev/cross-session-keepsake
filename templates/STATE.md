---
updated: 2026-12-12
---

# State

<!-- Copy this file to the root of your project as STATE.md, and keep it to these three
     headings. Everything the next session needs, and nothing it does not.

     Two things the record doctor reads, so they are here rather than forgotten:
       - the `updated:` date at the top is the day you last wrote this page. It is compared to
         the newest entry in your LOG.md, and a page older than the log is the rot the check
         exists for. Change it every time you write the page.
       - every line under Open carries what it waits on and the day it was filed. An item with
         no gate is one nobody can close; an item with no date is one that reads as current
         forever.
     An empty Open section is fine — nothing owed is a real answer, and the page says so by
     saying nothing. -->

## State

What is true right now, in a few lines. Present tense — not a summary of the week, but what a
session needs in order to act correctly.

- The deploy is live; the rollback path is untested.
- The schema change is applied in staging and not yet in production.

## Open

What is in flight, and what is blocked on what — each with the day it was filed.

- The billing migration — blocked on the vendor's sandbox credentials · filed 2026-12-12
- The new sign-in screen — waiting on a decision about the copy · filed 2026-12-12

## Next

One action, executable by someone who has never seen this project, and one line saying what
it is for.

  Next: add POST /webhook to server/routes.js, idempotent on event.id
  For:  so the vendor's retries stop double-billing a customer
