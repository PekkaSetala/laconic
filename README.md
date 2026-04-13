# laconic

Compressed communication mode for Claude Code. Grammatical, professional prose — cut to minimum tokens.

Same efficiency target as [caveman](https://github.com/JuliusBrussee/caveman), without the broken-grammar gimmick. Use it when you want shorter replies from Claude in contexts where caveman's "me want code" voice would be wrong — code review, commit messages, PR comments, technical discussion at work.

## What it does

- Cuts affirmations, hedging, meta-narration, transitions, intensifiers, politeness padding, and restatements of your question.
- Keeps code, file paths, error messages, and line references verbatim.
- Keeps grammar correct and standard. No article-dropping, no fragments-that-aren't-grammatical.
- Keeps commit messages, PRs, and authored artifacts at normal length — compression applies to the chat, not to things you ask Claude to write.
- Three intensity levels (`lite` / `full` / `ultra`) with measured token targets.

## What it doesn't do

- No persona. No Spartan cosplay. No dry wit, no deadpan one-liners, no archaic phrasing. If the reply has *flavor*, the mode is broken — it's meant to be short and factual, nothing else.
- No compression of code, errors, or technical accuracy.
- No silencing of honest "don't know" — fabricating a crisp wrong answer is worse than saying you're unsure.

## Install

```bash
claude plugin marketplace add PekkaSetala/laconic
```

## Use

| Command | Effect |
|---|---|
| `/laconic` | Activate at default level (`full`) |
| `/laconic lite` | Complete sentences, no filler. ~50% of baseline tokens. |
| `/laconic full` | Fragments allowed. ~30% of baseline tokens. *(default)* |
| `/laconic ultra` | Single word / single clause when sufficient. ~15% of baseline tokens. |
| `/laconic off` | Deactivate |

Natural-language triggers also work: say *"be laconic"*, *"be brief"*, *"less tokens"*, *"cut the fluff"* to activate, or *"stop laconic"* / *"normal mode"* to deactivate.

## Example

Question: *"Should I use Redis or Memcached?"*

- **Default Claude:** "Great question! Both Redis and Memcached are excellent in-memory caching solutions, and the right choice really depends on your specific needs. Redis offers more features, including persistence, while Memcached is simpler and focused purely on caching…"
- **`laconic lite`:** "Use Redis. You'll want persistence eventually, and Memcached can't give you that."
- **`laconic full`:** "Redis. Memcached has no persistence; you'll want it."
- **`laconic ultra`:** "Redis."

## Configuration

Default level can be set via environment variable or config file.

Environment:
```bash
export LACONIC_DEFAULT_MODE=lite
```

Config file at `~/.config/laconic/config.json`:
```json
{ "defaultMode": "lite" }
```

Valid values: `off`, `lite`, `full`, `ultra`.

## Credit

Architecture forked from [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) — same two-hook design, same skill-as-system-prompt pattern, same intensity-filtering approach. Only the ruleset content is new. If you want the caveman aesthetic, install that instead; this is the same idea with the grammar kept intact.

## License

MIT
