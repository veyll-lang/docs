---
group: Foundations
title: Installing the Toolchain
---

# Installing the Toolchain

Veyll ships as a cohesive, zero-dependency toolchain. One installation gives you four complementary binaries:

| Binary | Role |
|---|---|
| `veyl` | Primary CLI for scaffolding, checking, running, tracing, and testing |
| `veylc` | Compiler backend for IR emission, SMT-LIB2 export, and bytecode/Wasm builds |
| `loom` | Content-addressed package manager for Knots, Strands, and Weaves |
| `veyl-trace` | Query engine, multi-timeline diff tool, and offline trace inspector |

## Install on macOS & Linux

Run the official installer script in your terminal, then reload your shell profile:

```bash
curl -fsSL https://raw.githubusercontent.com/veyll-lang/veyll/main/scripts/veylup.sh | sh
veyl doctor
```

## Install on Windows (PowerShell)

Run the PowerShell installer, which places the binaries in `%USERPROFILE%\.veyll\bin` and updates your user `PATH`:

```bash
irm https://raw.githubusercontent.com/veyll-lang/veyll/main/scripts/veylup.ps1 | iex
veyl doctor
```

## Verifying Your Installation

`veyl doctor` inspects your local environment and confirms that `veyl`, `veylc`, `veyl-trace`, and the standard library (`std/`) are reachable:

```bash
veyl doctor
veyl --version
```

If `veyl` is not found immediately after installing, open a new terminal window so your updated `PATH` takes effect.

## Updating & Uninstalling

The toolchain includes built-in lifecycle commands managed by `veylup`:

| Command | Action |
|---|---|
| `veyl update` | Upgrade `veyl`, `veylc`, and `veyl-trace` to the latest release |
| `veyl doctor` | Verify binary paths, versions, and `std/` availability |
| `veyl uninstall` | Remove the toolchain cleanly from `~/.veyll` |

> Tip: If you use Visual Studio Code, install the `veyll-lang.veyll` extension right after running `veyl doctor` so your editor picks up the local language server (`veyl lsp`) automatically.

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
