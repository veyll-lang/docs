---
group: Veyll Trace
title: Watches, Diffs & Exporters
---

# Watches, Diffs & Exporters

Beyond ad-hoc queries, `veyl-trace` provides live watch expressions, multi-timeline diffing, CI report exporters, and an offline browser inspector.

## Watch Expressions (`trace-tui`)

Inside the terminal UI (`trace-tui`) or VS Code debugger, pin watch expressions to track values as you step forward or backward:

```bash
watch Account.Balance
watch Balance(t - 1)
watch delta(Balance)
```

## Multi-Timeline Diffing

Compare two candidate timelines side by side—for instance, comparing a surviving `#01` timeline against a pruned `#03` timeline:

```bash
veyl-trace diff --timelines #01,#03 run_0x9f2a.vyltrace
```

## CI Exporters & Offline Web UI (`trace-web`)

| Command | Output |
|---|---|
| `veyl-trace export --format sarif run.vyltrace` | SARIF 2.1.0 report for GitHub Code Scanning |
| `veyl-trace export --format junit run.vyltrace` | JUnit XML report for CI test dashboards |
| `veyl-trace serve run.vyltrace --open` | Launches `trace-web` offline inspector in your browser |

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

Keeping declarations explicit ensures that every collaborator can trace how data flows from frame `t` to `t + 1` without hidden side effects.

Whenever you refactor a module, re-run `veyl check --timeline=all` so the solver confirms no previously valid branch became accidentally pruned.

Because Veyll treats every `constraint` as an active contract across time rather than a passive comment, teams get immediate feedback right inside the editor and CI.

Pairing a code review with a `.vyltrace` recording lets reviewers scrub forward and backward through every affected tick before merging.

Consistent naming and explicit tick boundaries keep long-lived Veyll codebases easy to audit months after the original author has moved on.

When onboarding new contributors, walking through one verified timeline from `t = 0` to convergence usually explains the module faster than pages of prose.

Every deterministic check you add today becomes a permanent safety net for future refactors.
