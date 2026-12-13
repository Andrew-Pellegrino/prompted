# Weekly runbook (for after cutover; rehearse it in shadow weeks first)

How one approved issue becomes a web page and an email on the platform. Until cutover is approved,
steps 6 to 8 are done in dry-run mode only, and beehiiv sends the real issue as usual.

## Until cutover: keep the archive current from beehiiv

While beehiiv still sends, each Monday's issue reaches the platform after it is published there: add the
post (id, slug, title, send time from the beehiiv connector) to `platform/content/beehiiv-posts.json`, run
`npm run extract` (it re-downloads every public post and fails if any word differs), `npm test`, then build and
deploy. Issues 32 and 33 were added this way on November 23.

The build and QA read the Index from `origin/main` (`INDEX_SOURCE=main` in `npm run build` and `npm run qa`),
not from this branch's older copy in `index/`, so Index links always match the live page.

## The Revision Harvest (Sunday, first step after "approved"; since December 13, 2026)

The owner transferred full responsibility for the weekly Revision Harvest to Claude on December 13, 2026.
It is the first action after the owner's final "approved" (CLAUDE.md, "When the owner says approved", step 1),
every week, without being asked. It is not a separate scheduled task: the Monday "Prompted Revision
Harvest (weekly)" task is disabled and must stay disabled. The Harvest records why drafts needed correcting
so the next first draft makes fewer of those mistakes, while protecting Prompted's voice. Its job is
compounding editorial judgment, not a growing rulebook.

Where things are (owner's Google Drive, read with the Drive and Docs connectors): weekly folders are
`M-D-YY` folders inside "Weekly Issues" (`1j_F55ZjPNA8eSqxYc16RBh-HejQPgvZL`). The guidance owners are
"Prompted Production Specification — Current" (format, readability, QA; Google Doc
`1qsqPGPbSr6dI3edNAP34ghaysP3yhCyn9LEIW_Y0msQ`), "Prompted Project Context — Current" (stable editorial
and workflow rules; Google Doc `1CdjvkTssXq3x_Jai_XhZcp1tBd6C6E9sFMKHkBGxWsw` since December 13, 2026; the older
`.md` file of the same name is superseded history and is never edited or used) and the live "Prompted Weekly Newsletter
Conversion Prompt" (`1cg9cNMdTMDyHZT4RnNcISAVu_QRNf3OJXMgNN2jWCQc`, which the Sunday pipeline reads).
Nothing from these documents is copied into this repository.

1. **Check first.** Confirm `FINAL DRAFT APPROVED` is in the weekly folder. Search the folder (and Drive by
   title) for "Prompted Revision Harvest — [labeled week]". Exactly one Harvest per weekly folder: if one
   exists, update it in place; never create a second. Also check that the three previous weeks each have a
   Harvest, and backfill any gap in chronological order before this week's.
2. **Record the baseline.** Note the Drive modification time of every feedback document, draft, final and
   research pack in the folder. Never edit, rename, move or delete any of them. The canonical correction
   record is the direct-child Google Doc "First draft feedback and corrections"; later rounds have their own
   docs. If a correction record is blank or ambiguous, do not invent a lesson from it.
3. **Compare every stage.** Download each meaningful draft (FIRST, SECOND, ... and FINAL) to the scratchpad,
   extract the text and compare consecutive stages word by word. Every change must map to a logged change;
   report any that does not. Count reader notes per round and the number of rounds. Logged implementation
   items and reader notes are different units; do not add them together.
4. **Read the history and the rules.** Read every earlier Harvest (at least the recent ones in full) and the
   three guidance owners as they stand. Establish which guidance was in effect when this week's drafts were
   written. Never classify a draft as violating guidance introduced later.
5. **Classify each lesson** as exactly one of: issue-specific; reinforcement of existing guidance; candidate
   to watch across weeks; genuinely durable new guidance; repeated execution failure of established guidance.
   Each finding states this week's evidence (before and after), its history in earlier Harvests, its owner
   document and section, the classification and the action.
6. **Escalate, do not accumulate.** A first recurrence can stay reinforcement. If a failure recurs after a
   Harvest already reinforced or changed the rule, diagnose why the guidance is not reaching the draft
   (often a conflict between owner documents, a vague example, or a check that runs at the wrong moment) and
   make the smallest surgical change to the owner document, the live prompt or the QA check. If it persists
   after that, reassess the rule's wording for vagueness or conflict instead of stacking another rule.
7. **Golden-goose test** for every promotion or change: does it fix real reader friction without flattening
   voice, memorable phrasing, purposeful longer sentences, compressed synthesis, nuance or judgment? No
   length caps, punctuation bans or mechanical split rules. List apparent lessons that should not become rules.
8. **Change guidance surgically.** Edit the existing sentence in the owner document rather than adding a
   parallel rule. Use `replaceAllText` on exact current text that occurs once. After saving, export the
   document as text and confirm each new passage appears exactly once, the sentence it extends is still there
   once, and nothing else changed. Project Context is a Google Doc since December 13, 2026 and is edited the same
   way; the "Pending Project Context edits" section of the Harvest is now only for changes the owner must decide.
9. **Write the Harvest** as a Google Doc titled "Prompted Revision Harvest — [labeled week]" in the weekly
   folder, with: evidence and scope; guidance in effect; trend (notes and rounds against earlier weeks, as a
   direction, not a score); golden-goose test; numbered findings; successful rescues; lessons not to promote;
   classification summary; guidance changes with before and after and the reason, or exactly "No Current or
   live Prompted guidance files changed this week."; pending Project Context edits (or "None."); completion report;
   self-verification.
10. **Verify before reporting.** Read the saved Harvest back, confirm the folder holds exactly one Harvest,
    and re-check the baseline modification times. Do not report success from folder inspection, a preliminary
    analysis or an unsaved draft. Then tell the owner briefly what it found and changed, with the link.

## The Sunday recipe (from the approved Word draft; settled December 4, 2026)

This is the short path a Claude session follows once the owner says the final draft is approved. It was
rehearsed on issue 34: the converted text matched the sent issue word for word. There is no header image
and no beehiiv step: the email masthead is live text plus the one stable lockup image.

1. **Get the approved file.** In Drive, the newest document whose name contains `FINAL DRAFT APPROVED`.
   Download it (`download_file_content`) into the scratchpad, never the repository.
2. **Subtitle.** Draft one plain line summarising the issue (it becomes the email preview text and the web
   subtitle). It is editorial text: the owner approves it by approving the test email.
3. **Index links (owner's rule since December 13, 2026).** Do the Index review first (CLAUDE.md, "Publishing
   the weekly Index") so newly approved terms are live on `main` before you link and build. Link Index terms where they appear in the body.
   Check the issue text against the live terms (`surfaces` in `index/data.json` on `main`) and list each real
   technical use in a private `links.json`: `[{"text": "exact words in the issue", "href": "https://readprompted.org/index/#anchor"}]`.
   Skip accidental matches of ordinary words ("approval", "training", "contain") and never link inside a heading.
   Always include terms whose definition the feedback cut in favour of an Index link. Only the first occurrence
   is linked and the words are unchanged. The anchor must be a live term (QA refuses others). Index links render
   in Prompted red, underlined, on the web and in the email. There is no "In the Prompted Index" section at the
   bottom any more.
4. **Convert and check.** In `platform/`:

```bash
node scripts/docx-to-issue.mjs <approved.docx> --year 2026 --subtitle "<approved line>" --links links.json > approved.md
```

```bash
npm run new-issue -- approved.md
```

   Read every QA finding, then repeat with `--write`. Compare the new issue file's text with the docx once by
   eye (headings, bold leads, the closing line).
5. **Publish the page.** `npm test`, then build and deploy (commands in `CLAUDE.md`). The page can go up on
   Sunday: the build's embargo keeps a platform issue off the home page, archive, search, RSS and sitemap,
   and its own page returns 404, until its scheduled send time (Monday 8:45 a.m. Eastern). No Monday
   redeploy is needed. Full issue text is never served as a public data file.
6. **Test email.** **Send test** in the dashboard goes to `TEST_RECIPIENTS` only. The owner has approved
   unlimited test sends to their personal inbox. Read the result with the Gmail connector (search
   `from:brief@readprompted.org newer_than:1d`) and check: lockup and masthead, the "Week of" line, every
   section heading in order, bold story leads, red Index links in the body (no "In the Prompted Index" section after the
   closing), the footer with unsubscribe link. Fix the cause (never the words), redeploy and send again until
   it is right. Then send the owner one line: "Test email is in your inbox; reply approve or tell me what to change."
7. **Approve and schedule.** After the owner approves: **Prepare send**, **I approve this issue for sending**,
   schedule with the time left empty (Monday 8:45 a.m. Eastern).

## Sunday (reference detail for each step)

1. **Approved text in.** Save the approved issue as a text file in the small format described at the top
   of `platform/src/lib/import-text.mjs` (a `# Week of ...` line, `##` section headings, `###` story
   headings, `**bold**`, `[link text](https://...)`). Wording is copied exactly; nothing is rewritten.

```bash
npm run new-issue -- path/to/approved.md
```

   This prints the QA result without writing anything. Add `--write` when it is clean.

   No command line: in the dashboard open **Publish, Check a new issue before publishing**, paste the
   text, read the checks and the email preview, and download the issue file. That file is what gets
   added to `platform/content/issues/`.

2. **Build and check.**

```bash
npm test
```

```bash
npm run qa
```

   QA blocks on: a split opening, missing or reordered sections, a wrong closing line, bad links, an Index
   link to a term that is not live, any difference between the approved words and the rendered web page or
   email, a missing unsubscribe link, a missing or placeholder postal address.

3. **Publish the page.** Commit the new file in `platform/content/issues/` on the working branch and deploy
   (commands in `CLAUDE.md`). The issue page, the archive, search, RSS and the home page update together.

4. **Preview** in the dashboard: **Publish**, choose the issue. The email preview is the exact HTML that
   will be sent.

5. **Test email** to the authorised test inboxes (**Send test**). Record where it landed under
   **Tools, Where test emails landed**. While inbox placement is still being established, every real test
   needs the owner's go-ahead first.

6. **Owner approval.** **Prepare send**, read the checks, then **I approve this issue for sending**.
   Approval is tied to the exact text: if the issue file changes afterwards, the send refuses to go and
   must be prepared again.

7. **Schedule.** Leave the time empty for Monday 8:45 a.m. Eastern (daylight saving is handled). For a
   staged send, enter a tag so only that group is included first.

## Monday

8. **Send.** At the scheduled minute the platform snapshots the active, unsuppressed subscribers and sends
   in small batches within each provider's daily limit and any warm-up cap. If a limit is reached it
   continues the next day. If the provider says stop, or a sign-in has expired, it pauses, loses nobody,
   and shows the reason in the dashboard. Nobody can receive the same issue twice.

9. **Verify** in the dashboard: sent, failed and skipped counts; then, for a staged send,
   **Send to the N subscribers not yet included**.

10. **After.** Bounces and complaints reported by the provider suppress the address automatically.
    For a sender with no reports (Gmail), mark bounced addresses by hand: open the person, set status
    **bounced**.

## If something goes wrong

- The send has not started by 9:00 a.m.: send from the fallback (beehiiv, until it is retired). Never both.
- Failures listed as "unconfirmed": check the provider's own log before using **Retry failed**, because
  those messages may already have been delivered.
- Wrong text went out: nothing can recall email. Correct the issue file, redeploy the page, and decide
  whether a short correction is warranted.

## Monthly

- Download a full backup (**Tools**) and store it in private storage.
- Compare a fresh export from any other system still in use with the database (**Import, Compare only**).
