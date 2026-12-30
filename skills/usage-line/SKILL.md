---
name: usage-line
description: Install, check, fix or remove the status line that shows model, folder, git branch, context and 5-hour and 7-day usage limits at the bottom of Claude Code. Use for "show my usage limits", "show context in the status line", "usage line missing" or "remove the usage line".
argument-hint: "[install|status|uninstall]"
---

# Usage line

Manages a status line in the user's own Claude Code settings:

```
Opus 5.6 · claude-usage  main*      ctx ▓▓▓░░░░░ 38%   5h ▓▓░░░░░░ 24% 3h12m   7d ▓▓▓▓░░░░ 48% 2d4h
```

This skill only sets the line up. Claude Code draws it, so it stays visible when the skill is not running. It needs Node.js.

## Run

Pick the action from `$ARGUMENTS` or the request. If neither names one, run `status`, and offer `install` if the line is not set up.

```
node "${CLAUDE_SKILL_DIR}/scripts/setup.js" status
node "${CLAUDE_SKILL_DIR}/scripts/setup.js" install
node "${CLAUDE_SKILL_DIR}/scripts/setup.js" uninstall
```

Use the script for every change. Do not edit `settings.json` by hand.

## Rules

- If `install` reports a different status line, show it to the user and ask before running `install --force`, which replaces it.
- If the script says `settings.json` is not valid JSON, show the error and stop. Do not overwrite the file.
- After `install`, tell the user to restart Claude Code and send one message. Numbers appear after the first response.
- Never present sample numbers as the user's usage. For exact figures, point them to `/usage`.

## Fix problems

Run `status` first, then match the symptom:

- **Nothing shows:** restart Claude Code, check the project folder is trusted, then run `claude --debug` to see script errors. A company's managed settings can also disable custom status lines.
- **`disableAllHooks` is on:** it turns status lines off too. Ask before changing it.
- **`--` stays after several messages:** the plan may not report limits to the status line.
- **Numbers differ from `/usage`:** the line uses this session's last response, so it can lag.
- **`⚠ out in 1h20m`:** an estimate. At the average pace in this window, that limit runs out before it resets.
- **Parts are missing:** a narrow terminal drops folder and branch first, then model, bars, reset times and the 7-day limit.
- **No branch:** the folder is not a git repository, or git is not on the PATH.
- **A model-specific weekly limit is missing:** the line covers only the 5-hour and overall 7-day limits.
