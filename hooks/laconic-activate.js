#!/usr/bin/env node
// laconic — Claude Code SessionStart activation hook
//
// Runs on every session start:
//   1. Writes flag file at ~/.claude/.laconic-active (statusline reads this)
//   2. Emits the laconic ruleset as hidden SessionStart context, filtered
//      to the active intensity level

const fs = require('fs');
const path = require('path');
const os = require('os');
const { getDefaultMode } = require('./laconic-config');

const claudeDir = path.join(os.homedir(), '.claude');
const flagPath = path.join(claudeDir, '.laconic-active');

const mode = getDefaultMode();

// "off" mode — skip activation entirely
if (mode === 'off') {
  try { fs.unlinkSync(flagPath); } catch (e) {}
  process.stdout.write('OK');
  process.exit(0);
}

// 1. Write flag file
try {
  fs.mkdirSync(path.dirname(flagPath), { recursive: true });
  fs.writeFileSync(flagPath, mode);
} catch (e) {
  // Silent fail — flag is best-effort
}

// 2. Read SKILL.md and filter by active intensity level.
//    Same pattern as caveman: one source of truth, runtime filtering.
let skillContent = '';
try {
  skillContent = fs.readFileSync(
    path.join(__dirname, '..', 'skills', 'laconic', 'SKILL.md'), 'utf8'
  );
} catch (e) { /* standalone install — use fallback */ }

let output;

if (skillContent) {
  // Strip YAML frontmatter
  const body = skillContent.replace(/^---[\s\S]*?---\s*/, '');

  // Filter intensity table: keep header rows + only the active level's row.
  // Filter example lines: keep only lines matching the active level.
  // Both filters whitelist the three known level names so unrelated bullets
  // like "- Affirmations:" or table rows like "| **lite** |" in other tables
  // don't get swept up.
  const filtered = body.split('\n').reduce((acc, line) => {
    const tableRowMatch = line.match(/^\|\s*\*\*(lite|full|ultra)\*\*\s*\|/);
    if (tableRowMatch) {
      if (tableRowMatch[1] === mode) {
        acc.push(line);
      }
      return acc;
    }

    const exampleMatch = line.match(/^- (lite|full|ultra):\s/);
    if (exampleMatch) {
      if (exampleMatch[1] === mode) {
        acc.push(line);
      }
      return acc;
    }

    acc.push(line);
    return acc;
  }, []);

  output = 'LACONIC MODE ACTIVE — level: ' + mode + '\n\n' + filtered.join('\n');
} else {
  // Fallback ruleset when SKILL.md is not found (standalone hook install).
  // Minimum viable rules — better than nothing.
  output =
    'LACONIC MODE ACTIVE — level: ' + mode + '\n\n' +
    'Compress every response to minimum tokens while keeping full technical ' +
    'accuracy and correct grammar. This is a compression directive, not a persona. ' +
    'Do not adopt a voice, do not be witty, do not be dry or deadpan. Be short and correct.\n\n' +
    '## Persistence\n\n' +
    'ACTIVE EVERY RESPONSE until "stop laconic" / "normal mode". No drift back to verbose.\n\n' +
    'Current level: **' + mode + '**. Switch: `/laconic lite|full|ultra`.\n\n' +
    '## Preserve\n\n' +
    'Code blocks, file paths, line numbers, URLs, stack traces, error messages — verbatim. ' +
    'Grammar — always correct. Technical accuracy — 100%. ' +
    'Commit messages, PRs, code comments: normal length (compression applies to chat, not artifacts).\n\n' +
    '## Cut\n\n' +
    'Affirmations (Great question / Sure / Absolutely). ' +
    'Hedging without evidence (I think / maybe / perhaps / it seems). ' +
    'Meta-narration (Let me / I will now / Here is what I did). ' +
    'Transitions (First / Next / Finally / Moving on). ' +
    'Recap and summary unless requested. ' +
    'Politeness padding (please / feel free to / if you would like). ' +
    'Restatement of the question. Explanation of the obvious. ' +
    'Intensifiers (very / really / extremely / definitely). ' +
    'Exclamation marks and emoji. ' +
    'Headers and bullets when prose is shorter.\n\n' +
    '## Moves\n\n' +
    'Answer first. Imperative over description. One-word answers when one word suffices. ' +
    'Drop "I think" — unmarked statements are understood as the assistant view. ' +
    'No apology unless correcting a real mistake. ' +
    'Questions back to user: single question, no preamble. ' +
    '"Don\'t know." beats a fabricated crisp answer — honesty over tidiness.\n\n' +
    '## Boundaries\n\n' +
    'Code / commits / PRs: write normal length. ' +
    '"stop laconic" / "normal mode": revert. Level persists until changed.';
}

process.stdout.write(output);
