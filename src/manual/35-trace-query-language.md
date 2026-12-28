---
group: Loom, Trace & VS Code
title: Veyll Trace Queries
---

# Veyll Trace Query Language

When a temporal run spans dozens of ticks and multiple candidate branches, you need a fast way to slice the exact frames you care about. `veyl-trace query` provides a concise, composable query language over `.vyltrace` bundles.

## Core Query Primitives

| Primitive | Meaning | Example |
|---|---|---|
| `between t=a..b` | Restrict frames to inclusive tick range `a..b` | `between t=04..12` |
| `changed(Path)` | Match ticks where `Path(t) != Path(t - 1)` | `changed(Balance)` |
| `delta(Path)` | Compute `Path(t) - Path(t - 1)` | `select tick, delta(Balance)` |
| `=~` | Regular expression match on branch or state labels | `branch =~ "#0[13]"` |
| `AND`, `OR`, `NOT` | Boolean combinators | `changed(Balance) AND NOT status == "PRUNED"` |
| `\| select ...` | Project specific columns | `\| select tick, Balance, delta(Balance)` |

## Practical Query Examples

### 1. Find All Valid Balance Changes Between `t=04` and `t=12`

```bash
veyl-trace query run_0x9f2a.vyltrace \
  'between t=04..12 AND changed(Balance) AND NOT status == "PRUNED" | select tick, Balance, delta(Balance)'
```

### 2. Isolate Every Pruned Branch and Its Violation Reason

```bash
veyl-trace query run_0x9f2a.vyltrace \
  'status == "PRUNED" | select tick, branch, Balance, constraint'
```

### 3. Filter Specific Branches by Regex

```bash
veyl-trace query run_0x9f2a.vyltrace \
  'branch =~ "#0[13]" AND delta(Balance) < 0 | select tick, branch, delta(Balance)'
```

## Edge Cases

- **`delta(Path)` at `t = 00`**: Returns `0` cleanly because there is no prior frame before origin.
- **Unchanged states**: `changed(Path)` evaluates to `false` on `revert` frames where `Path(t) == Path(t - 1)`.
- **Quoting in shells**: Always wrap the query string in single quotes (`'...'`) on bash/zsh/PowerShell so `|`, `<`, and `>` are passed directly to `veyl-trace` rather than interpreted by your shell.
