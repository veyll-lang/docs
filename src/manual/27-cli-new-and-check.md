---
group: CLI & Compiler
title: veyl new & veyl check
---

# `veyl new` & `veyl check`

`veyl new` and `veyl check` are the two commands you will reach for at the start of every project and before every commit.

## `veyl new <project>`

Scaffolds a minimal, ready-to-run Veyll workspace containing `veyl.toml` and `src/main.vyl`.

```bash
veyl new my-ledger
cd my-ledger
veyl check src/main.vyl
```

## `veyl check <file.vyl>`

Parses, type-checks, and runs the temporal constraint solver across all candidate branches in `<file.vyl>`. Every branch that violates a `constraint` or `invariant` is stamped `✕ PRUNED`, while surviving paths are marked `● VERIFIED` and `▲ CONVERGED`.

### Common Flags

| Flag | Description |
|---|---|
| `--json` | Emit structured JSON diagnostics and timeline receipts for CI |
| `--explain <CODE>` | Print detailed help for a diagnostic code (or use `veyl explain E010`) |
| `-h, --help` | Display command-specific help |

### Example

```bash
veyl check src/main.vyl
veyl explain E010
```

### Exit Codes

| Code | Meaning |
|---|---|
| `0` | At least one valid timeline verified cleanly |
| `1` | Syntax error, type error, or all timelines pruned |
| `2` | Invalid CLI arguments |
