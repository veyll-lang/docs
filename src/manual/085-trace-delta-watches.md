---
group: Veyll Trace
title: Watch Expressions & delta(Path)
---

# Watch Expressions & delta(Path)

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
