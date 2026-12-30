#!/usr/bin/env node
// Claude Code status line: model, folder and git branch on the left;
// context, 5-hour and 7-day usage on the right.
const { spawnSync } = require('child_process');
const path = require('path');

const HOUR = 60;
const DAY = 24 * HOUR;

let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  let data = {};
  try { data = JSON.parse(raw) || {}; } catch {}
  const limits = data.rate_limits || {};

  const DIM = 2, YELLOW = 33, RED = 31;
  const paint = (color, s) => `\x1b[${color}m${s}\x1b[0m`;
  const clean = (s) => String(s ?? '').replace(/[\x00-\x1f\x7f-\x9f]/g, '');
  const clip = (s, n) => ([...s].length > n ? [...s].slice(0, n - 1).join('') + '…' : s);

  const time = (min) => {
    min = Math.max(0, Math.ceil(min));
    if (min >= DAY) return `${Math.floor(min / DAY)}d${Math.floor((min % DAY) / HOUR)}h`;
    if (min >= HOUR) return `${Math.floor(min / HOUR)}h${String(min % HOUR).padStart(2, '0')}m`;
    return `${min}m`;
  };

  // Minutes until the limit runs out at the window's average pace,
  // or null when it lasts until the reset or it is too early to tell.
  const runsOut = (pct, remaining, length) => {
    const elapsed = length - remaining;
    if (pct < 10 || pct >= 100 || elapsed < length * 0.05) return null;
    const eta = ((100 - pct) * elapsed) / pct;
    return eta < remaining ? eta : null;
  };

  const meter = (label, pct, { warn, alert, resetsAt, length }, show) => {
    if (typeof pct !== 'number') return { color: DIM, text: `${label} --` };
    let color = pct >= alert ? RED : pct >= warn ? YELLOW : DIM;
    const n = Math.min(8, Math.max(0, Math.round((pct / 100) * 8)));
    let text = label;
    if (show.bars) text += ' ' + '▓'.repeat(n) + '░'.repeat(8 - n);
    text += ` ${Math.floor(pct)}%`;
    if (resetsAt) {
      const remaining = (resetsAt * 1000 - Date.now()) / 60000;
      if (show.resets) text += ` ${time(remaining)}`;
      const eta = runsOut(pct, remaining, length);
      if (eta !== null) {
        if (color === DIM) color = YELLOW;
        if (show.pace) text += ` ⚠ out in ${time(eta)}`;
      }
    }
    return { color, text };
  };

  const git = (cwd, args) => {
    const r = spawnSync('git', ['--no-optional-locks', ...args], {
      cwd, encoding: 'utf8', timeout: 400, windowsHide: true, maxBuffer: 16 * 1024 * 1024,
    });
    return r.status === 0 ? r.stdout : null;
  };

  const branch = (cwd) => {
    const out = git(cwd, ['status', '--porcelain=v2', '--branch']);
    // Too slow in a huge repository: the name alone is cheap.
    if (out === null) return (git(cwd, ['branch', '--show-current']) || '').trim();
    let name = (/^# branch\.head (.+)$/m.exec(out) || [])[1] || '';
    if (name === '(detached)') name = (/^# branch\.oid (\w{7})/m.exec(out) || [])[1] || '';
    return clip(name, 24) + (/^[^#\n]/m.test(out) ? '*' : '');
  };

  // Claude Code needs 4 spare columns, or it cuts the line.
  const width = (Number(process.env.COLUMNS) || 80) - 4;

  const cwd = data.workspace?.current_dir || data.cwd;
  const model = clean(data.model?.display_name).replace(/\s*\(.*\)$/, '');
  let place = '';
  if (cwd) {
    const name = clip(clean(path.basename(cwd) || cwd), 24);
    place = [name, clean(branch(cwd))].filter(Boolean).join('  ');
  }

  const build = (show) => {
    const left = [show.model && model, show.place && place].filter(Boolean).join(' · ');
    const right = [
      meter('ctx', data.context_window?.used_percentage, { warn: 60, alert: 80 }, show),
      meter('5h', limits.five_hour?.used_percentage,
        { warn: 70, alert: 90, resetsAt: limits.five_hour?.resets_at, length: 5 * HOUR }, show),
    ];
    if (show.week) {
      right.push(meter('7d', limits.seven_day?.used_percentage,
        { warn: 70, alert: 90, resetsAt: limits.seven_day?.resets_at, length: 7 * DAY }, show));
    }
    const size = [...left].length + (left ? 3 : 0) + [...right.map((m) => m.text).join('   ')].length;
    return { left, right, size };
  };

  // Drop the least important part until the line fits.
  const show = { place: true, model: true, bars: true, resets: true, week: true, pace: true };
  let line = build(show);
  for (const part of Object.keys(show)) {
    if (line.size <= width) break;
    show[part] = false;
    line = build(show);
  }

  // The leading reset code keeps the padding from being trimmed.
  const pad = ' '.repeat(Math.max(0, width - line.size) + (line.left ? 3 : 0));
  console.log('\x1b[0m' + (line.left ? paint(DIM, line.left) : '') + pad +
    line.right.map((m) => paint(m.color, m.text)).join('   '));
});
