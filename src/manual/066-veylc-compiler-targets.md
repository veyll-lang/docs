---
group: CLI & Compiler
title: veylc Targets & IR
---

# `veylc` Compiler Targets & IR

While `veyl` is the everyday developer CLI, `veylc` is the underlying compiler binary. You can invoke `veylc` directly to inspect intermediate representations (HIR/MIR), export SMT-LIB2 proofs, or compile to bytecode, WebAssembly, and native C99.

## Inspection Commands

| Command | Output |
|---|---|
| `veylc check <file.vyl>` | Parse and type-check without running full branch search |
| `veylc solve <file.vyl>` | Solve temporal constraints across all branches |
| `veylc emit-ir <file.vyl>` | Emit lowered High-level IR (HIR) as JSON |
| `veylc emit-mir <file.vyl>` | Emit Mid-level IR (MIR) as JSON |
| `veylc emit-smt2 <file.vyl>` | Emit an SMT-LIB2 verification script |
| `veylc verify <file.vyl>` | Symbolically verify invariants via the SMT backend |

## Compilation Targets (`veylc build`)

`veylc build` compiles a `.vyl` program into portable or native artifacts:

```bash
veylc emit-smt2 src/main.vyl > proof.smt2
veylc build --target wasm32 src/main.vyl
veylc build --target c99 src/main.vyl
```

Supported targets include `.vylc` bytecode, `wasm32` (`.wasm`), and standalone C99 (`.c`).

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
