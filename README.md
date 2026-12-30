# claude-usage

Your Claude Code usage limits, always visible under the prompt, aligned right.

```
                     5h ▓░░░░░░░ 12% 1h32m   7d ░░░░░░░░ 4% 4d13h
```

It comes as a Claude Code skill that sets up a [status line](https://code.claude.com/docs/en/statusline). No dependencies, no network requests, no credentials read.

## Requirements

- Claude Code
- Node.js on your PATH
- A plan that reports usage limits. The Claude Code docs list Pro, Max and Ultra.

## Install

**1. Add the skill.**

Windows (PowerShell):

```powershell
Invoke-WebRequest https://github.com/rbrnka/claude-usage/releases/latest/download/usage-line-skill.zip -OutFile usage-line-skill.zip
Expand-Archive usage-line-skill.zip "$HOME\.claude\skills" -Force
```

macOS and Linux:

```bash
curl -fLO https://github.com/rbrnka/claude-usage/releases/latest/download/usage-line-skill.zip
mkdir -p ~/.claude/skills
unzip -o usage-line-skill.zip -d ~/.claude/skills
```

**2. Turn it on.** Restart Claude Code and run:

```
/usage-line install
```

**3. Restart Claude Code** and send a message. The numbers appear after the first response.

To update, repeat all three steps.

## Commands

| Command | What it does |
| :- | :- |
| `/usage-line status` | Shows what is set up |
| `/usage-line install` | Sets up the line. Asks before replacing a different one. |
| `/usage-line uninstall` | Removes the line and keeps your other settings |

The first change saves your old settings as `settings.json.usage-line-backup`.

## What it shows

| Part | Meaning |
| :- | :- |
| `5h` | 5-hour limit used |
| `7d` | 7-day limit used, all models |
| `1h32m` | Time until that limit resets |
| `--` | No data for that limit |

Text is dim below 70%, yellow from 70% and red from 90%. In a narrow terminal, the bars and reset times go first, then the 7-day limit.

## Known limits

- The numbers come from the current session's last response, so they can lag behind `/usage`.
- Weekly limits for a single model are not shown.
- `--` is normal before the first response. If it stays, your plan may not report limits.

## Manual install

Save [`usage-line.js`](skills/usage-line/scripts/usage-line.js) in `~/.claude/`, then add this to `~/.claude/settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/usage-line.js",
    "refreshInterval": 60
  }
}
```

On Windows, use the full path with forward slashes: `node \"C:/Users/YOUR_NAME/.claude/usage-line.js\"`.

## Remove everything

Run `/usage-line uninstall`, then delete `~/.claude/skills/usage-line`.

## License

MIT. This is an unofficial project, not affiliated with Anthropic.
