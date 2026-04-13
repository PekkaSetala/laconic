#!/usr/bin/env node
// laconic — UserPromptSubmit hook
// Inspects user input for /laconic commands and natural-language triggers,
// writes the active level to the flag file.

const fs = require('fs');
const path = require('path');
const os = require('os');
const { getDefaultMode } = require('./laconic-config');

const flagPath = path.join(os.homedir(), '.claude', '.laconic-active');

let input = '';
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input);
    const prompt = (data.prompt || '').trim().toLowerCase();

    // 1. Explicit slash command: /laconic [level]
    if (prompt.startsWith('/laconic')) {
      const parts = prompt.split(/\s+/);
      const cmd = parts[0]; // /laconic or /laconic:laconic
      const arg = parts[1] || '';

      if (cmd === '/laconic' || cmd === '/laconic:laconic') {
        let mode = null;
        if (arg === 'off' || arg === 'stop') mode = 'off';
        else if (arg === 'lite') mode = 'lite';
        else if (arg === 'full') mode = 'full';
        else if (arg === 'ultra') mode = 'ultra';
        else mode = getDefaultMode();

        if (mode === 'off') {
          try { fs.unlinkSync(flagPath); } catch (e) {}
        } else {
          fs.mkdirSync(path.dirname(flagPath), { recursive: true });
          fs.writeFileSync(flagPath, mode);
        }
      }
    }

    // 2. Natural-language activation triggers — activate at default level
    else if (/\b(be laconic|laconic mode|less tokens|be brief|cut the fluff)\b/i.test(prompt)) {
      fs.mkdirSync(path.dirname(flagPath), { recursive: true });
      fs.writeFileSync(flagPath, getDefaultMode());
    }

    // 3. Natural-language deactivation triggers
    if (/\b(stop laconic|normal mode|laconic off)\b/i.test(prompt)) {
      try { fs.unlinkSync(flagPath); } catch (e) {}
    }
  } catch (e) {
    // Silent fail — never block the prompt
  }
});
