#!/usr/bin/env node
// Approved Word draft (the "FINAL DRAFT APPROVED" .docx from Drive) -> the approved-text form that
// `npm run new-issue` reads (see src/lib/import-text.mjs). Words are never changed: this only maps the
// house layout (masthead, section headings, story subheadings, bold, italics, closing) to markup.
//
//   node scripts/docx-to-issue.mjs <approved.docx> --year 2026 [--subtitle "..."] [--links links.json] > approved.md
//
// --send      Only for a one-time year in review ("The Year in AI: 2026" in place of the week line): its send slot,
//             Eastern time, as "YYYY-MM-DD" or "YYYY-MM-DD HH:MM".
// --subtitle  The one-line summary used as the email preview text and web subtitle. It is editorial text,
//             so it must be wording the owner has seen and approved (it appears in the test email).
// --links     Optional JSON list of {"text": "exact words", "href": "https://readprompted.org/index/#anchor"} to link the FIRST
//             occurrence of each phrase (Index links that replace a cut definition). The words stay as written.
// Needs pandoc (preinstalled in Claude Code cloud sessions).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { SECTION_ORDER, yearSections } from '../src/lib/issue-model.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const file = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!file) { console.error('Usage: node scripts/docx-to-issue.mjs <approved.docx> --year YYYY [--subtitle "..."] [--links links.json]'); process.exit(2); }
const year = opt('--year') || (/(20\d\d)/.exec(file) || [])[1];
if (!year) { console.error('Give --year (the docx week line usually has no year).'); process.exit(2); }

let SECTIONS = SECTION_ORDER;
const md = execFileSync('pandoc', ['-f', 'docx', '-t', 'markdown-smart', '--wrap=none', file], { encoding: 'utf8' });
// Pandoc escapes punctuation with a backslash; the importer only treats \* \[ \] \\ as escapes, so undo the rest.
const unescape = (s) => s.replace(/\\([^*[\]\\])/g, '$1');
const paras = md.split(/\n{2,}/).map((p) => p.replace(/\n/g, ' ').trim()).filter(Boolean);

const out = [];
let section = null, sawWeek = false;
for (const p of paras) {
  const plain = p.replace(/^\*+|\*+$/g, '').trim();
  if (!sawWeek) {
    const m = /^Week of (.+)$/.exec(plain);
    if (m) { sawWeek = true; out.push(`# Week of ${/\d{4}$/.test(m[1]) ? m[1] : `${m[1]}, ${year}`}`); if (opt('--subtitle')) out.push(`> ${opt('--subtitle')}`); }
    const y = /^The Year in AI: (\d{4})$/.exec(plain);
    if (y) {
      if (!opt('--send')) { console.error('A year in review needs --send "YYYY-MM-DD HH:MM" (Eastern).'); process.exit(2); }
      sawWeek = true; SECTIONS = yearSections(y[1]); out.push(`# ${plain} | send ${opt('--send')}`); if (opt('--subtitle')) out.push(`> ${opt('--subtitle')}`);
    }
    continue; // masthead lines ("Prompted", "Your Weekly AI Brief") are layout, not content
  }
  const boldOnly = /^\*\*[^*]+\*\*$/.test(p);
  if (boldOnly && SECTIONS.includes(plain)) { section = plain; out.push(`## ${plain}`); continue; }
  if (boldOnly && section === SECTIONS[0]) { out.push(`### ${unescape(plain)}`); continue; }
  if (/^\*?[—-]{1,3}\s*Prompted\*?$/.test(p)) { out.push('— Prompted'); continue; }
  out.push(unescape(p));
}
if (!sawWeek) { console.error('No "Week of ..." line found: is this the approved newsletter?'); process.exit(1); }

let text = out.join('\n\n') + '\n';
if (opt('--links')) {
  for (const { text: phrase, href } of JSON.parse(readFileSync(opt('--links'), 'utf8'))) {
    const at = text.search(new RegExp(`(?<![\\w\\[])${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w\\]])`));
    if (at < 0) { console.error(`Link phrase not found: "${phrase}"`); process.exit(1); }
    text = text.slice(0, at) + `[${phrase}](${href})` + text.slice(at + phrase.length);
  }
}
process.stdout.write(text);
