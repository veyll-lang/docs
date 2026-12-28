---
group: VS Code & Tooling
title: Veyll for VS Code
---

# Veyll for VS Code (`veyll-lang.veyll`)

The official `veyll-lang.veyll` extension connects your editor directly to `veyl lsp` and the DAP reverse-stepping debugger.

## Installation

```bash
code --install-extension veyll-lang.veyll
```

- **Open VSX Registry**: [open-vsx.org/extension/veyll-lang/veyll](https://open-vsx.org/extension/veyll-lang/veyll)
- **Direct `.vsix` Download (v1.0.5)**: [veyll-1.0.5.vsix](https://github.com/veyll-lang/vscode/releases/download/v1.0.5/veyll-1.0.5.vsix)

## What You Get

- **Live LSP Diagnostics**: Inline underlines and explanations the moment a `constraint` or type rule is violated.
- **DAP Reverse-Stepping**: Full `stepBack` and `reverseContinue` controls over `.vyltrace` snapshots.
- **Custom Webview Panels**: `TimelineDagPanel` (`trace-sidebar.svg`) for visual `1:2`-slope DAG inspection and `ProofInspectorPanel` (`loom-sidebar.svg`) for viewing `META/proofs.json` receipts.
- **12 Custom File Icons**: Distinct icons for `.vyl`, `.vyltrace`, `veyl.toml`, `veyl.lock`, `.vylc`, `.vylspec`, `.vyltest`, `.vylpkg`, `.vylidx`, `.vylproof`, `loom.toml`, and `.vylfmt`.

## Flags, Keys & Defaults

Every flag and manifest key in this command family is explicit, scriptable, and identical across Linux, macOS, and Windows. When an option is omitted, Veyll resolves the safest deterministic default from `veyl.toml` and the workspace lockfile.

| Option / Key | Scope | Default | Behavior |
|---|---|---|---|
| `--json` | CLI / CI | `false` | Emits machine-readable JSON diagnostics and BLAKE3 trajectory receipts |
| `--timeline=all` | Solver | `all` | Explores every reachable `branch` arm up to the configured bound |
| `--offline` | Network / Cache | `false` | Restricts resolution strictly to the local Loom cache and `veyl.lock` |
| `--explain <CODE>` | Diagnostics | — | Prints the full error rationale and fix recipe for codes such as `E010` |

## Copyable Workflow Examples

Run the standard workspace check first to confirm that your configuration parses cleanly and produces a deterministic receipt:

```bash
veyl check src/main.vyl --timeline=all --json
```

When preparing a CI pipeline or verifying a clean checkout against `veyl.lock`, lock down network access and inspect the exit status directly:

```bash
veyl doctor
veyl test --offline
```

Both commands emit deterministic output so log diffs between local developer workstations and CI runners remain clean and predictable.

## Exit Codes & Diagnostics

| Exit Code | Status | Typical Cause & Resolution |
|---|---|---|
| `0` | `● VERIFIED` | All constraints hold across at least one surviving trajectory |
| `1` | `✕ PRUNED` / Error | Syntax, type, or constraint violation; inspect the span or run `veyl explain` |
| `2` | Usage Error | Unknown flag, malformed `veyl.toml` key, or missing target path |

If an invocation fails unexpectedly in automation, re-run with `--json` to capture the exact diagnostic code, source span, and counterexample tick without ANSI escape sequences.

## Practical Notes for Teams

- Commit `veyl.lock` to version control so every contributor and CI runner resolves the exact same verified dependency graph.
- Prefer project-local settings in `veyl.toml` over per-machine shell aliases so builds remain reproducible across workstations.
- In automated environments, pair `veyl check --json` with `veyl-trace` SARIF output to surface pruned timelines directly on pull requests.

## Troubleshooting Checklist

1. Run `veyl doctor` to confirm binary versions, cache permissions, and workspace root detection.
2. Verify that external editors have not introduced a leading UTF-8 BOM or inconsistent line endings.
3. Re-run with `--offline` if a corporate proxy blocks registry metadata refreshes.
