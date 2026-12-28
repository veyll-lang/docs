---
group: Constraints & Solver
title: Bounded Quantifiers
---

# Bounded Quantifiers (`forall t in a..b`)

By default, `forall t:` checks a rule across every tick of the execution. When a rule only applies during a specific phase—such as a warmup window, a 10-tick escrow hold, or a settlement period—you can scope it with a **bounded quantifier**: `forall t in start..end:`.

## Half-Open Range Semantics

Ranges in Veyll are half-open (`start <= t < end`), matching `for i in start..end` loops:

- `forall t in 0..10:` checks ticks `0, 1, 2, 3, 4, 5, 6, 7, 8, 9`.
- `forall t in 1..5:` skips `t = 0` (useful when a state is initialized to `0` at origin and must stay positive starting at `t = 1`).

```vyl
state QueueLen(t) : Int = 0

invariant BoundedQueue {
  forall t in 0..8: QueueLen(t) >= 0 && QueueLen(t) <= 32
}

branch enqueue(items: Int) {
  push ~> QueueLen(t + 1) = QueueLen(t) + items
  drop ~> QueueLen(t + 1) = QueueLen(t)
}

fn main() {
  enqueue(20)
  enqueue(20)
}
```

## Combining Bounded & Unbounded Rules

A module can mix unbounded safety rules (`forall t:`) with windowed phase rules (`forall t in 0..4:`). For example, you might require `Balance(t) >= 0` forever while also requiring a minimum reserve during the first three ticks:

```vyl
state Balance(t) : Int = 1000

constraint AlwaysNonNeg {
  forall t: Balance(t) >= 0
}

invariant WarmupFloor {
  forall t in 0..3: Balance(t) >= 500
}

branch spend(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  spend(600)
}
```

Here, committing `600` at `t = 1` satisfies `AlwaysNonNeg` (`400 >= 0`) but violates `WarmupFloor` (`400 < 500`), so the solver prunes it cleanly.

## Edge Cases

- **Bounds larger than the run**: If a run only reaches `t = 3` and your invariant says `forall t in 0..10`, the solver checks `0..=3` cleanly without padding extra empty ticks.
- **Empty range (`0..0`)**: Trivially satisfied; `veyl check` emits a warning if a range is empty.
