---
group: Constraints & Proofs
title: Existential Goals (exists t)
---

# Existential Goals (`exists t`)

Universal rules (`forall t:`) express **safety**: *"nothing bad ever happens."* Existential rules (`exists t:`) express **liveness**: *"something good eventually happens."*

Use `exists t:` when a valid timeline must reach a target milestone at least once before finishing—such as completing a handshake, clearing a debt, or reaching a settled state.

## Syntax & Behavior

```vyl
state Phase(t) : Int = 0

constraint ValidPhase {
  forall t: Phase(t) >= 0 && Phase(t) <= 2
}

constraint ReachedCommit {
  exists t: Phase(t) == 2
}

branch handshake {
  advance ~> Phase(t + 1) = Phase(t) + 1
  stay    ~> Phase(t + 1) = Phase(t)
}

fn main() {
  handshake()
  handshake()
}
```

In this example:
- `stay -> stay` ends at `Phase = 0`. It never breaks `ValidPhase`, but it never satisfies `ReachedCommit`, so it is pruned at the end of the horizon.
- `advance -> advance` reaches `Phase = 2` at `t = 2`, satisfying both `ValidPhase` and `ReachedCommit` (`● VERIFIED`).

## When `exists t` Is Evaluated

Unlike `forall t:` (which prunes a branch the instant a tick violates it), `exists t:` cannot prune a timeline mid-flight because a later tick might still satisfy the goal. Instead, `veyl-solver` checks `exists t:` once a timeline reaches the end of its horizon: if no tick `0..=T` satisfied the predicate, the timeline is pruned.

## Combining Safety and Liveness

The strongest specifications pair one `forall t` safety rule with one `exists t` liveness rule:

| Rule Kind | Quantifier | Question Answered | Pruned When |
|---|---|---|---|
| Safety | `forall t:` | Does it stay safe at every step? | Immediately on violation |
| Liveness | `exists t:` | Does it reach the goal at least once? | At end of horizon if never met |

## Edge Cases

- **Origin counts**: If frame `t = 0` already satisfies `exists t: P(t)`, the goal is met immediately for every timeline starting from that origin.
- **Unreachable goal**: If no sequence of branch arms can reach the target within the ticks in `main()`, all timelines are pruned and `veyl check` exits with status `1`.

## Mental Model & Design Rationale

This chapter builds on Veyll's central rule: *make time and rules explicit so illegal states become unrepresentable before execution*. Rather than hiding mutations behind implicit callbacks or ambient global state, every declaration makes its inputs, its tick boundary (`t` versus `t + 1`), and its failure condition visible to both the reader and the compiler.

## Annotated Code Walkthrough

Consider how these rules behave inside a self-contained module with explicit state, a standing constraint, and a reversible branch:

```vyl
state Balance(t) : Int = 1000
state Retries(t) : Int = 0

constraint SafeLedger {
  forall t: Balance(t) >= 0 && Retries(t) <= 3
}

branch apply_step(delta: Int) {
  commit ~> {
    Balance(t + 1) = Balance(t) + delta
    Retries(t + 1) = Retries(t)
  }
  retry ~> {
    Balance(t + 1) = Balance(t)
    Retries(t + 1) = Retries(t) + 1
  }
}

test "preserves safety across commit and retry" {
  apply_step(-250)
  assert Balance(t) >= 0
}
```

1. **Origin frame (`t = 0`)**: `Balance(0)` starts at `1000` and `Retries(0)` starts at `0`.
2. **Atomic transition (`t -> t + 1`)**: Every right-hand expression inside `commit ~>` or `retry ~>` reads from frame `t`, so updates never observe half-written state.
3. **Solver check**: Both candidate timelines are checked against `SafeLedger`; any step pushing `Balance` below `0` or `Retries` above `3` is pruned immediately with an exact counterexample.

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
