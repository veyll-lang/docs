---
group: CLI & Compiler
title: veyl test, fmt & doctor
---

# `veyl test`, `fmt` & `doctor`

Beyond checking and running, `veyl` includes built-in commands for running unit tests, formatting source files, and diagnosing your local environment.

## `veyl test <path>`

Executes all `test { ... }` blocks in a `.vyl` file, a `.vyltest` file, or an entire directory. Every `assert` statement is verified across all surviving timelines.

```bash
veyl test src/main.vyl
veyl test tests/
```

## `veyl fmt <path>`

Formats `.vyl` files to the canonical Veyll style (2-space indentation, consistent spacing around `~>` and `:`, and normalized LF line endings). Pass `--check` in CI to fail if any file is unformatted:

```bash
veyl fmt src/main.vyl
veyl fmt --check src/main.vyl
```

## `veyl doctor`

Inspects your installed `veyl`, `veylc`, and `veyl-trace` binaries, verifies `std/` library resolution, and reports any missing PATH entries or version mismatches.

| Command | Use Case |
|---|---|
| `veyl test` | Run `test` and `assert` blocks locally or in CI |
| `veyl fmt --check` | Enforce canonical formatting in pull requests |
| `veyl doctor` | Troubleshoot toolchain installation and `std/` paths |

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
