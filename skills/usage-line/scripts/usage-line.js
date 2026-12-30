#!/usr/bin/env node
// Claude Code status line: 5-hour and 7-day usage limits, aligned right.
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  let limits = {};
  try { limits = JSON.parse(raw).rate_limits || {}; } catch {}

  const left = (epoch) => {
    const min = Math.max(0, Math.ceil((epoch * 1000 - Date.now()) / 60000));
    if (min >= 1440) return `${Math.floor(min / 1440)}d${Math.floor((min % 1440) / 60)}h`;
    if (min >= 60) return `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}m`;
    return `${min}m`;
  };
  const paint = (pct, s) =>
    `\x1b[${pct >= 90 ? 31 : pct >= 70 ? 33 : 2}m${s}\x1b[0m`;

  const part = (label, w, full) => {
    const pct = w?.used_percentage;
    if (typeof pct !== 'number') return { pct: 0, text: `${label} --` };
    const n = Math.min(8, Math.max(0, Math.round((pct / 100) * 8)));
    const bar = full ? '▓'.repeat(n) + '░'.repeat(8 - n) + ' ' : '';
    const reset = full && w.resets_at ? ` ${left(w.resets_at)}` : '';
    return { pct, text: `${label} ${bar}${Math.floor(pct)}%${reset}` };
  };

  // Claude Code needs 4 spare columns, or it cuts the line.
  const width = (Number(process.env.COLUMNS) || 80) - 4;
  const build = (full) => [part('5h', limits.five_hour, full), part('7d', limits.seven_day, full)];
  const size = (ps) => ps.map((p) => p.text).join('   ').length;

  let parts = build(true);
  if (size(parts) > width) parts = build(false);
  if (size(parts) > width) parts = parts.slice(0, 1);

  // The leading reset code keeps the padding from being trimmed.
  const pad = ' '.repeat(Math.max(0, width - size(parts)));
  console.log('\x1b[0m' + pad + parts.map((p) => paint(p.pct, p.text)).join('   '));
});
