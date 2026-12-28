---
group: Veyll Trace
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

## Mental Model: Inspecting Time Without Mutating It

Every `.vyltrace` recording is an immutable, content-addressed ledger of each logical frame `t` and every candidate branch explored by the solver. Instead of setting breakpoints that pause a live process and risk altering timing, you query and scrub a finished recording at full speed.

```bash
veyl run src/main.vyl --trace out/run.vyltrace
veyl-trace query out/run.vyltrace 'between t=00..12 AND changed(Balance) | select tick, branch, Balance, delta(Balance)'
```

Because each frame stores structural deltas rather than full heap copies, jumping forward from `t = 02` to `t = 12` or stepping backward from `t = 08` to `t = 04` executes in constant time per tick.

## Annotated Query & Output Walkthrough

When inspecting a multi-branch trace, combine range filters, regex branch matchers, and status predicates to isolate the exact transition of interest:

```bash
veyl-trace query out/run.vyltrace \
  'between t=01..10 AND (branch =~ "#0[13]" OR status == "PRUNED") | select tick, branch, status, delta(Balance)'
```

Typical deterministic output:

```text
tick  branch  status       delta(Balance)
t=01  #01     ● VERIFIED   -400
t=02  #02     ✕ PRUNED     -1200 (violates NonNeg: got -200)
t=03  #01     ▲ CONVERGED  +0
```

Notice how `● VERIFIED`, `▲ CONVERGED`, and `✕ PRUNED` always pair clear iconography with textual status labels so reports remain unambiguous in terminals, CI logs, and web views.

## Edge Cases & Common Pitfalls

- **Reading `t + 1` on the right-hand side**: Expressions on the right of `=` inside a transition arm can only read `t` or `t - 1`. Attempting to read `t + 1` triggers a compile-time causality error.
- **Shadowing across ticks**: Treat `Name(t)` as an immutable snapshot at tick `t`. When you need an intermediate calculation inside a transition, bind it cleanly with a pure `fn` helper or a local `let`.
- **Unbounded fan-out**: When chaining several multi-arm `branch` calls in sequence, keep your branching factor intentional or cap exploration bounds in `veyl.toml` so solver checks remain sub-second.
- **Implicit conversions**: Veyll never silently widens `Int` to `Float` or coerces `Bool` to `Int`. Annotate types explicitly to keep solver constraints exact.

## Cross-Platform & Determinism Notes

Because `veyl-hir`, `veyl-solver`, and `veyl-runtime` forbid randomized hash seeds and unordered iteration, every diagnostic span, branch ID (`#01`, `#02`), and BLAKE3 state hash is bit-for-bit identical across Linux, macOS, and Windows.

## Related Reference Chapters

- **Foundations**: Review *Time as a Dimension* and *Your First Safe Ledger* for the core tick model.
- **Constraints & Proofs**: See *Standing Rules (constraint)* and *Reading Counterexamples* for pruning diagnostics.
- **CLI & Tooling**: Run `veyl check --timeline=all` or open the timeline in `veyl-trace` to inspect every branch visually.

## Quick Summary

- State advances strictly at explicit `~>` boundaries from `t` to `t + 1`.
- Standing `constraint` and `invariant` rules slice across every reachable tick before commit.
- Every surviving trajectory carries a deterministic BLAKE3 fingerprint ready for replay.

## Practical Guidelines & Takeaways

Start with the smallest possible state surface and add constraints incrementally. Running `veyl check --timeline=all` after each rule shows you immediately which branches remain viable and which invalid transitions get pruned, keeping both your mental model and your test suite sharp.
