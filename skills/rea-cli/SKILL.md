---
name: rea-cli
description: Use this skill to drive the rea-remake CLI (`rea`) — batch file analysis, strings/secrets/entropy extraction, and JSON output for scripting. Use when the task asks to run, script, or batch a rea analysis from a shell, or when tool output should be machine-readable.
---

# REA-CLI

The `rea` command (`repos/rea-remake-cli`, bin entry `rea`) wraps the rea-remake-anything engine as a shell tool.

## Install / run

From `repos/rea-remake-cli`: `npm install`, then either `npm link` (global `rea`) or run directly:

```powershell
node src/cli.js analyze C:\path\to\sample.exe
```

## Commands

- `rea analyze <target>` — full JSON report (type, strings sample, entropy, secrets, PE/ELF headers).
- `rea detect <target>` — file type only.
- `rea strings <target>` — ASCII + UTF-16 strings.
- `rea secrets <target>` — credential/IOC findings with severity counts.
- `rea entropy <target>` — entropy profile and verdict.
- `rea batch <dir>` — analyze every file under a directory (recursive), writing one JSON per file plus a `rea-batch-summary.json`.
- `rea version` — prints the CLI and engine version.

All commands stream JSON to stdout; `--no-color` is the default (no color ever). Exit code 0 = success, 1 = target missing/unreadable, 2 = bad usage.

## Scripting notes

- Pipe into PowerShell `ConvertFrom-Json` for automation.
- Use `rea batch` on a downloads folder for triage; sort the summary by `secrets.totalFindings` and `entropy.whole` descending to prioritize.
- Never run `rea` on a file you do not own or are not authorized to inspect; the CLI reads bytes only and never executes targets.

## Layout

- `repos/rea-remake-cli/src/cli.js` — argument parsing and output formatting.
- Repo: <https://github.com/youandinotai/rea-remake-cli>.
