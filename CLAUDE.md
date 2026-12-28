# Prompted — engineering notes for Claude Code sessions

Read `docs/platform/HANDOFF.md` first. It says what is done, what is verified, and what is next.
`docs/platform/WEEKLY-RUNBOOK.md` describes how an issue is published and sent ("The Sunday recipe" is the short path from the approved Word draft).
Then `docs/platform/SENDING-PROVIDER.md` (Amazon SES is the main sender: fully set up and tested in the sandbox;
only Amazon's production access is outstanding) and `docs/platform/DELIVERABILITY.md`: inbox placement is the open problem, and no real email may be
sent, even to the test inbox, without the owner's approval for that send.

## What this repository is

- `main` is **production**. GitHub Pages serves it: `index.html` (redirect to readprompted.org since November 23), `index/` (the public
  Prompted Index), `assets/`. A scheduled task edits `index/data.json` on `main` every Monday.
- `platform-dev` is the **development branch** for the self-owned publishing platform in `platform/`.
  It has never been merged or deployed to production.

## Hard rules

1. Never commit, push, merge or deploy to `main` without the owner's explicit approval.
2. Never edit `index/` on this branch. The platform reads it; only the Index task writes it.
3. No further spending without the owner's explicit approval for that purchase. The owner bought the domain
   `readprompted.org` at Cloudflare Registrar in November 2026 (the only cost so far). No paid plans,
   credits or other billing otherwise.
4. Production systems are read-only until an approved cutover: beehiiv, the Distribution CRM, roster files,
   Typefully, scheduled tasks, live sends.
5. No private data in this public repository, ever: no subscriber lists, rosters, CRM notes, exports, API
   keys or per-issue business metrics. Tests and fixtures use synthetic identities (`@example.*`).
6. Infrastructure must stay independent of Miami University (no university domain, mailbox or student-only
   entitlement). Altman Institute branding is editorial identity only.
7. Sending defaults to dry run. `SEND_MODE=live` in a non-production environment only reaches
   `TEST_RECIPIENTS`. Never mail the real audience during development. Test sends (always limited to
   `TEST_RECIPIENTS`) use a real provider as soon as one is connected, even in dry-run mode.
8. Editorial text is never rewritten by code. Renderers wrap approved words in markup and nothing else.

## Architecture (all in `platform/`)

| Part | Where | Notes |
| --- | --- | --- |
| Issue source | `content/issues/NNN-slug.json` | One approved issue file feeds web and email. Schema in `src/lib/issue-model.mjs`. |
| Static site | `src/build.mjs` -> `dist/` | Home, archive with search, issue pages, subscribe, campaign short links `/s/<code>/`, RSS, read-only Index copy. |
| Email | `src/lib/render-email.mjs` | 608px table layout, live masthead text, one stable lockup image. |
| QA | `src/lib/qa.mjs` | Blocks approval on errors (format, links, rendering drift, footer). |
| Worker | `src/worker/` | Cloudflare Worker: public signup, confirm/unsubscribe, tracking, webhooks, admin API, cron sender. |
| Database | `migrations/0001_init.sql` | Cloudflare D1. Private; reachable only through the authenticated admin API. |
| Delivery | `src/worker/providers.mjs` | Replaceable adapters: Amazon SES (`ses.mjs`), Brevo, Resend, Gmail API, dry run. `brevo.mjs` and `ses.mjs` also feed the dashboard's status panels. Decision record: `docs/platform/SENDING-PROVIDER.md`. |
| Static serving | `src/worker/assets.mjs`, `entry.embedded.mjs` | The built site is packaged inside the Worker script (see "Deploying"). |
| Analytics | `src/worker/engagement.mjs` | First-party opens and clicks, raw and estimated human, per link and group; retention. See `docs/platform/ANALYTICS.md`. |
| Admin UI | `admin/` | Plain JS; contains no data. |
| Migration | `scripts/extract-beehiiv.mjs` | Public beehiiv pages -> issue JSON, with a verbatim-text check. |

Free-plan constraints that shaped the code: D1 allows 50 queries per Worker invocation (use `db.batch()`),
Workers allow 50 subrequests and about 10 ms CPU per invocation (sends go out in chunks from cron).

## Commands (run inside `platform/`)

```bash
npm install            # wrangler only; the app itself has no runtime dependencies
npm test               # 54 tests, in-memory SQLite behind the D1 interface
npm run build          # SITE_URL=... SITE_ENV=preview|production; also packages dist/ into .generated/ for the Worker
npm run qa -- <slug>   # pre-send QA for one issue
npm run new-issue -- approved.md --write   # approved text -> content/issues/NNN-slug.json (see src/lib/import-text.mjs)
npm run extract        # re-download public beehiiv posts and re-extract (idempotent)
npm run admin-secret   # generate the dashboard password and Worker secrets
npm run dev            # local Worker + local D1 (needs a .dev.vars file; see docs/platform/OWNER-SETUP.md)
```

## Deploying the preview from a Claude Code cloud session

The platform is served at **https://readprompted.org** (the owner's permanent domain; `www` redirects to
it) and still at the original address https://prompted-platform-dev.readprompted.workers.dev. Same Worker
(`prompted-platform-dev`), same D1 database (`prompted-dev`), cron every minute. **It is in production since
the cutover on December 6, 2026**: public, indexable, issue pages gated (`READER_GATE = "on"`), sending live
to the real audience (`AUDIENCE_SENDING = "enabled"`). beehiiv no longer sends; it stays online as a frozen archive.
Every deploy now reaches real readers: always build with `SITE_ENV=production`, run `npm test` first, and never
deploy an issue file the owner has not approved.

The owner's Cloudflare API token is a network secret for `api.cloudflare.com` in the cloud environment.
The session never sees it: the proxy swaps it in. So run wrangler with any placeholder value:

```bash
export CLOUDFLARE_API_TOKEN=placeholder
```

```bash
SITE_URL=https://readprompted.org SITE_ENV=production INDEX_SOURCE=main npm run build && npx wrangler deploy
```

- Cloudflare's static-assets upload does **not** work through that proxy (it needs a short-lived upload
  ticket in the same header the proxy overwrites). That is why the site is packaged inside the Worker
  script. Do not try to route around the proxy with a relay; that was blocked once and should stay blocked.
- The packaged script is about 0.8 MB gzipped against a 3 MB free limit. `npm run build` fails loudly near
  the limit. At that point deploy with real static assets from a machine with a direct `wrangler login`.
- The dashboard password is in the owner's private Google Doc "Prompted dashboard password (private)"
  (personal Drive, read it with the `mcp__Google_Drive__*` tools). Sign in with POST `/api/admin/login`
  and an `Origin: https://readprompted.org` header. Keep it in the scratchpad only; never write it into the repo,
  logs or chat. Replaced December 13, 2026, after a session lost its copy.
- Personal details and credentials are Worker secrets, never in `wrangler.toml`: `ADMIN_PASSWORD_HASH`,
  `SESSION_SECRET`, `WEBHOOK_SECRET`, `POSTAL_ADDRESS` (the owner's approved address, set November 12;
  never write it into the repository), `TEST_RECIPIENTS` (the owner's authorised inboxes), `GMAIL_CLIENT_ID`,
  `GMAIL_CLIENT_SECRET`, `BREVO_API_KEY`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (IAM user
  `prompted-ses-sender`, restricted policy), `SES_TOPIC_ARN` (the SNS topic; only it is accepted), later
  `RESEND_API_KEY`, `REPLY_TO`.
- The Gmail refresh token is stored in the private database by the dashboard's "Connect Gmail" button.
- New migrations must be applied to the preview: `npx wrangler d1 migrations apply DB --remote`.
- Remote database access: `npx wrangler d1 execute DB --remote --command "..."`.
- The token now has full account and zone access (the owner widened it on November 12). DNS records and
  email forwarding for `readprompted.org` are managed through the Cloudflare API with
  `curl -H "Authorization: Bearer x" https://api.cloudflare.com/client/v4/...` (the proxy swaps the real
  token in). Current records are listed in `docs/platform/OWNER-SETUP.md`, section 6c. Keep exactly one
  SPF record on the bare domain and one DMARC record, and keep every DKIM record (two for Brevo, three for
  Amazon SES) DNS-only (grey cloud). Amazon's own SPF record lives on `bounce.readprompted.org` only.
- Amazon reports sends it chose not to make (Auto Validation, its own suppression list) as "Permanent
  bounces". `ses.mjs` turns those into `held`, which never suppresses a subscriber. Do not undo that.
- SES reports: `/api/hooks/ses` has no secret in its address. It trusts only Amazon-signed SNS messages
  for `SES_TOPIC_ARN` (`src/worker/sns.mjs`), recent, once each (`webhook_messages`). Do not add a URL
  key to it and do not weaken the signature check. Brevo's hook keeps its `?key=` secret.
- SES stays out of the sending chain until Amazon grants production access (read from the account every
  30 minutes). Bulk mode (`SES_BULK = "on"`) is verified against real SES; in the sandbox a recipient
  must be a verified identity named in the IAM policy (the owner's Miami test inbox is), or on our own domain.
- Every SES message carries the tag `prompted_send`; Amazon's signed Send report settles people whose run was
  interrupted (never blindly resent). `seed-check@readprompted.org` is routed to the Worker, which keeps the
  receiving server's authentication headers (`/api/admin/inbound-checks`).
- Engagement tracking is first-party only and **on** (`TRACK_OPENS`, `TRACK_CLICKS`) since December 28, 2026, approved by the
  owner; it applies to every send, tests included. Tracking URLs carry a random per-send `track_id`, never the subscriber
  token. Keep click redirects limited to stored `http(s)` links and keep them working when recording fails.
  Amazon's own open and click tracking stays off. The "In the Prompted Index" email section was dropped on December 13 (`INDEX_TERMS_EMAIL = ""`): Index terms are linked in the body instead (WEEKLY-RUNBOOK.md, Sunday recipe step 3).
- **The preview database holds the REAL subscriber ledger as private staging (since November 12).** See
  `docs/platform/HANDOFF.md`, "State of the preview database". Never export it into the repository, tests,
  logs or chat, and never run a blanket delete on it.
- `AUDIENCE_SENDING` is the hard lock for the real audience: anything but `"enabled"` forces issue sends to
  the dry-run adapter. Only an approved cutover sets it (`docs/platform/CUTOVER-RUNBOOK.md`).
- Amazon's mailbox simulator (`*@simulator.amazonses.com`) is allowed as a test recipient outside
  production, only through SES. Use it to test SES without reaching a person.
- `GET /api/admin/cutover/readiness` is the live go/no-go check (read-only).
- `FROM_EMAIL` is a plain setting in `wrangler.toml` (`brief@readprompted.org`), not a secret.
- Signup confirmations on the preview never leave the platform unless `PREVIEW_CONFIRMATIONS = "live"`.
- A new cron schedule takes a few minutes to start firing after the first deploy.
- Cloudflare's management API rate-limits bursts (error 971, wait a few minutes). Do not fire many
  `wrangler d1 execute` calls in a row; read state through the dashboard's own `/api/admin/*` instead.

## Keeping state across sessions (since December 13, 2026)

Long sessions get their early history compressed into summaries, and summaries lose detail. So nothing
important may live only in a conversation:

- **One fresh session per Sunday.** The owner starts a new Claude Code session on this repository each Sunday
  and says "approved" there. Do not carry a week's work in an old session.
- **The repository is the memory.** At the start of any session, read `docs/platform/HANDOFF.md` "Current state"
  before acting; trust it, this file and the live systems over anything remembered or summarised.
- **Checkpoint durable facts as they happen**, not at the end: a new decision by the owner, a changed rule, a
  scheduled task turned on or off, a document moved or replaced. Write it into the right file (this file for
  standing rules, `WEEKLY-RUNBOOK.md` for procedure, `HANDOFF.md` "Current state" for where things stand),
  commit to `platform-dev` and push, before moving on. Then a lost summary costs nothing.
- **Before trusting a summary**, re-read what it points to (the file, the Drive document, the scheduled task)
  instead of acting on the summary's wording.
- `HANDOFF.md` "Current state" stays short (a screen or two), dated, and free of private data and per-issue
  business metrics (no subscriber counts, no audience sizes). Older detail moves below it as history.

## When the owner says "approved" (Sundays)

On a Sunday, the owner saying "approved" means: the final draft is approved and its `FINAL DRAFT APPROVED`
docx is in that week's Drive folder. That single word starts this workflow (no reminder task is used):

1. **Revision Harvest (mandatory, first, every week; since December 13, 2026).** Before anything else, write
   that week's "Prompted Revision Harvest", exactly as "The Revision Harvest" in `docs/platform/WEEKLY-RUNBOOK.md`
   describes: full methodology, saved in the weekly folder, verified by reading it back, with a visible
   completion report. Exactly one Harvest per weekly folder: if one exists, update it in place. Never edit a
   feedback document, draft, approved final or research pack. The owner does not have to ask for it. Its
   guidance changes apply from the next issue, so they never hold up this week's send. Then tell the owner in
   two or three lines what it found and changed, with its link, and carry on.
2. **Subscriber check.** Read beehiiv for everyone who signed up since the last read plus everyone
   `inactive` or `pending`, merge into the private ledger, import (migration mode), run Compare and back up
   privately (`CUTOVER-RUNBOOK.md`, "T minus 1 day", step 2). Stop and tell the owner if anyone active here
   has opted out in beehiiv. People activated here on purpose that beehiiv still shows as pending are expected.
3. **Index review (since December 13, 2026; replaces the Monday Index task, now disabled).** Count existing
   terms in the approved issue and pick new candidates, exactly as "Publishing the weekly Index" below
   describes. If there are candidates, send the owner a short list (term, where it files, definition, plain
   English, why it matters, use count) and wait. Their decision reply is approval to publish the Index to `main`
   right away. With no candidates, publish the counts and carry on without asking.
4. **Issue in.** "The Sunday recipe" in `docs/platform/WEEKLY-RUNBOOK.md`, steps 1 to 5: the approved docx,
   a subtitle you draft, Index links in the body for every real use of a live term (including the ones just
   approved), `docx-to-issue.mjs`, `new-issue`, tests, build and deploy. Build after the Index is on `main`.
   The issue stays hidden until Monday 8:45 a.m. Eastern.
5. **Test email** to the owner's personal inbox (approved, unlimited). Read it through Gmail, fix and resend
   until it is right, then tell the owner it is ready and wait.
6. When the owner says "approve" (or "approved") again: Prepare send, approve, schedule for Monday 8:45 a.m.
   Eastern, and set a one-off check-in for about 8:52 a.m. Monday that reviews the send.
7. **Checkpoint.** Rewrite the "Current state" section at the top of `docs/platform/HANDOFF.md` (see "Keeping
   state across sessions" below), commit it to `platform-dev` and push. That is the whole of Sunday.

**Done on Sunday December 6, 2026 (the cutover, kept as a record):** the owner decided on December 4 that their final "approve"
of the test email is also the go-ahead for the cutover, because they have exams on Monday morning. On that
approval, in this order: confirm `GET /api/admin/cutover/readiness` is go and that this week's beehiiv issue is
not scheduled (ask the owner if unsure); do the production deploy (`CUTOVER-RUNBOOK.md`, "Cutover", steps 1 and
2); switch the Index subscribe buttons (`CUTOVER-MANIFEST.md` row 4, a links-only commit to `main` that the
owner approved); then approve and schedule the issue for Monday 8:45. A check-in at 8:50 a.m. Monday reviews
the send and reports to the owner. If anything looks wrong, pause or cancel, never improvise and never send twice. The Monday LinkedIn task reads
`https://readprompted.org/feed.xml` at 8:57, after the issue appears at 8:45.

## Publishing the weekly Index (now part of Sunday)

Since December 13, 2026 the Index is updated on Sunday, inside the "approved" workflow, so new terms can be
linked in the issue that introduced them. The Monday task "Prompted Index Weekly Update" is disabled; its stored
prompt still documents the counting rules. The live data is `index/data.json` on `main`.

1. Count: for the approved issue's text, match every term's `surfaces` (case-insensitive, word boundaries,
   longest match wins, each span once). Every surface is "editorial": read each match in its sentence and skip
   ordinary-language uses ("approval" by an auditor, "contain" meaning include, an economic "model"). Record
   `termMentions` per term id.
2. Candidates: technical terms a smart non-technical student would struggle with, not covered by any existing
   surface or destination, that the issue explains. Leave out pure finance and legal terms and single
   appearances (the owner rejects those). Check past issues in `platform/content/issues/` for use counts.
   Small surface additions to existing terms (a singular or plural the list lacks) go in the same list.
3. Ask the owner (skip when there is nothing to decide). Their reply approves the publish.
4. Write the changes as `prompted-index-changes-1` JSON in the scratchpad: one file with the issue and
   `pendingAdd`, then one with `approved` (the script only accepts approvals for pending items), and apply both
   in a scratch worktree of `origin/main` with `node platform/scripts/apply-index-changes.mjs`. Apply surface
   additions with a short script and write the file back compact (`separators=(',',':')`, `ensure_ascii=False`).
5. Render `<wt>/index/` locally (Playwright, check the new anchors and the console), commit
   "Weekly update YYYY-MM-DD", `git push origin HEAD:main`, and confirm
   https://andrew-pellegrino.github.io/prompted/index/data.json shows the new `updated`. Remove the worktree.
   Never edit `index/` on this branch.
6. Add a dated RUN LOG line to the Review Queue doc (12ZsPiJ0dr6KDvq-Jgq-vHdulkhlcWdIXZ3ZCmikWtvo).
7. Rebuild the platform (`INDEX_SOURCE=main`) so its Index copy and QA see the new terms, then link them.

"Publish the Index" from the owner on another day still means the same single `index/data.json` commit to `main`.

## Where current project sources live (not in this repo)

Project records are private Google Drive documents (owner's account): "00 START HERE — Prompted Current State",
"Prompted Production Specification — Current", "Prompted Project Context — Current", the Growth & Expansion
Roadmap and the Distribution CRM. Read them through the Drive connector; do not copy them here.
beehiiv publication id: `pub_bdc13836-4740-4bea-827d-e076f2059ca4`.

## Style for anything written to the owner

Plain English, no em dashes in prose, explain technical terms by what they do.
