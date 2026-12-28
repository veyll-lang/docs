---
group: VS Code & Tooling
title: TimelineDag & ProofInspector Panels
---

# TimelineDag & ProofInspector Panels

## Overview

In Veyll, state transitions are explicit, time-indexed at discrete ticks `t`, and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that branch (`✕ PRUNED`) and preserves every valid trajectory (`● VERIFIED`).

## Syntax & Semantics

```vyl
state Metric(t) : Int = 100

constraint WithinBounds {
  forall t: Metric(t) >= 0 && Metric(t) <= 1000
}

branch adjust(delta: Int) {
  apply ~> Metric(t + 1) = Metric(t) + delta
  keep  ~> Metric(t + 1) = Metric(t)
}

fn main() {
  adjust(50)
}
```

## Key Guarantees

- **Deterministic ordering**: Compiler maps and sets use ordered `BTreeMap` / `BTreeSet` structures so hashes and diagnostics never depend on hash-seed randomization.
- **Reversible transitions**: Every `~>` step records an exact delta, allowing `veyl trace` and the VS Code DAP debugger to step forward and backward across ticks.
- **Three Loom classes**: Shared dependencies are organized strictly into **Knot** (rules), **Strand** (temporal data structures), and **Weave** (verified domain modules).

## Verification Workflow

```bash
veyl check --timeline=all main.vyl
veyl run --replay=latest main.vyl
```

See the interactive lessons in **Act IX** to experiment with live changes and inspect the resulting BLAKE3 trajectory hashes.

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
