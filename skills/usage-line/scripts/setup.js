#!/usr/bin/env node
// Installs, checks or removes the usage line in the user's Claude Code settings.
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const settingsFile = path.join(dir, 'settings.json');
const backupFile = settingsFile + '.usage-line-backup';
const target = path.join(dir, 'usage-line.js');
// Forward slashes: Git Bash on Windows eats backslashes.
const command = `node "${target.replace(/\\/g, '/')}"`;

const [action = 'status', flag] = process.argv.slice(2);
const fail = (msg) => { console.error(msg); process.exit(1); };

function read() {
  if (!fs.existsSync(settingsFile)) return {};
  const text = fs.readFileSync(settingsFile, 'utf8').replace(/^\uFEFF/, '');
  if (!text.trim()) return {};
  let data;
  try { data = JSON.parse(text); } catch (e) {
    fail(`${settingsFile} is not valid JSON: ${e.message}\nNothing was changed.`);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    fail(`${settingsFile} is not a JSON object. Nothing was changed.`);
  }
  return data;
}

function write(data) {
  // Keep the settings from before the usage line, even after a reinstall.
  if (!ours && fs.existsSync(settingsFile)) fs.copyFileSync(settingsFile, backupFile);
  fs.writeFileSync(settingsFile, JSON.stringify(data, null, 2) + '\n');
}

const settings = read();
const current = settings.statusLine;
const ours = /usage-line\.js/.test(current?.command || '');

if (action === 'install') {
  if (current && !ours && flag !== '--force') {
    fail(`A different status line is set:\n${JSON.stringify(current, null, 2)}\n` +
      'Nothing was changed. Run "install --force" to replace it.');
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'usage-line.js'), target);
  settings.statusLine = { type: 'command', command, refreshInterval: 60 };
  write(settings);
  console.log(`Installed.\nScript: ${target}\nSettings: ${settingsFile}`);
  if (fs.existsSync(backupFile)) console.log(`Previous settings: ${backupFile}`);
  console.log('Restart Claude Code and send one message.');
} else if (action === 'uninstall') {
  if (ours) {
    delete settings.statusLine;
    write(settings);
    console.log('Removed the status line setting.');
  } else {
    console.log('The usage line is not in settings.json. Settings were not changed.');
  }
  if (fs.existsSync(target)) { fs.unlinkSync(target); console.log(`Deleted ${target}`); }
} else if (action === 'status') {
  console.log(`Node: ${process.version}`);
  console.log(`Settings: ${settingsFile}`);
  console.log(`Script file: ${fs.existsSync(target) ? 'present' : 'missing'}`);
  console.log(`Status line: ${ours ? 'usage line' : current ? 'a different one' : 'not set'}`);
  if (current) console.log(`Command: ${current.command}`);
  if (settings.disableAllHooks) console.log('Warning: disableAllHooks is true, so status lines are off.');
} else {
  fail('Use: setup.js [install [--force] | status | uninstall]');
}
