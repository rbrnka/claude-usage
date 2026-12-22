# claude-usage

Your Claude Code usage limits, always visible at the bottom right of the terminal.

```
                              5h ▓▓▓▓▓▓░░ 72% 1h14m   7d ▓▓▓▓▓▓▓░ 93% 3d5h
```

One small Node script with no dependencies. It uses Claude Code's built-in [status line](https://code.claude.com/docs/en/statusline), makes no network requests and reads no credentials.

## Requirements

- Claude Code
- Node.js on your PATH
- A plan that reports usage limits. The Claude Code docs list Pro, Max and Ultra.

## Install

1. Save `usage-line.js` in `~/.claude/`.
2. Add this to `~/.claude/settings.json`. It replaces any `statusLine` you already have.

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/usage-line.js",
    "refreshInterval": 60
  }
}
```

3. Restart Claude Code and send a message. The numbers appear after the first response.

## What it shows

| Part | Meaning |
| :- | :- |
| `5h` | 5-hour limit used |
| `7d` | 7-day limit used |
| `1h14m` | Time until that limit resets |
| `--` | No data for that limit |

Text is dim below 70%, yellow from 70% and red from 90%.

In a narrow terminal, the bars and reset times go first, then the 7-day limit.

## Known limits

- The numbers come from the current session's last API response. Usage elsewhere may not show until your next message.
- `--` is normal before the first response. If it stays, your plan may not report limits to the status line.

## Customize

Edit `usage-line.js`. The colour thresholds are in `paint`, and the bar is in `part`.

## Try it without Claude Code

```bash
echo '{"rate_limits":{"five_hour":{"used_percentage":72},"seven_day":{"used_percentage":38}}}' | COLUMNS=80 node usage-line.js
```

## Uninstall

Remove `statusLine` from `~/.claude/settings.json` and delete `~/.claude/usage-line.js`.

## License

MIT. This is an unofficial project, not affiliated with Anthropic.
