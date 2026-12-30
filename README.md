<img src="logo.svg" alt="" width="96">

# claude-usage

A status line under the Claude Code prompt: model, folder and git branch on the left, context and usage limits on the right. When you are on pace to hit a limit before it resets, it warns you.

![Two sample status lines. On a normal day everything is grey. When going too fast, context at 82% is red, and the 5-hour limit at 60% is yellow and says "out in 1h14m".](demo.png)

It comes as a Claude Code skill that sets up a [status line](https://code.claude.com/docs/en/statusline). No dependencies, no network requests, no credentials read.

## Requirements

- Claude Code
- Node.js on your PATH
- Git, optional, for the branch
- A plan that reports usage limits, for `5h` and `7d`. The Claude Code docs list Pro, Max and Ultra.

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
| `Opus 5.6` | Current model |
| `claude-usage  main*` | Folder and git branch. `*` means uncommitted changes, including new files. |
| `ctx` | Context used, as reported by Claude Code. With auto-compact on, 100% is where it compacts. |
| `5h` | 5-hour limit used |
| `7d` | 7-day limit used, all models |
| `1h32m` | Time until that limit resets |
| `⚠ out in 1h20m` | At your average pace in this window, the limit runs out before it resets |
| `--` | No data yet |

### Colours

| Part | Dim | Yellow | Red |
| :- | :- | :- | :- |
| `5h` and `7d` | below 70% | from 70%, or earlier with a pace warning | from 90% |
| `ctx` | below 60% | from 60% | from 80% |

### Pace warning

The pace warning waits until 10% of the limit is used and 5% of the window has passed (15 minutes for `5h`, about 8 hours for `7d`), because earlier estimates jump around.

### Narrow terminals

In a narrow terminal, parts disappear in this order: folder and branch, model, bars, reset times, 7-day limit, pace warning text.

## Known limits

- The numbers come from the current session's last response, so they can lag behind `/usage`.
- The `*` is missing if `git status` takes longer than 0.4 seconds.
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
