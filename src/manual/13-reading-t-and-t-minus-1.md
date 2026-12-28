---
group: Temporal State
title: Reading t and t - 1
---

# Reading `t` and `t - 1`

Because every `state` in Veyll is a timeline of immutable frames, reading past values is both safe and zero-cost. You do not need extra "previousValue" variables—the language gives you direct access to `t` and `t - 1`.

## Reading `Name(t)` Inside Transitions

Inside a `branch` or `transition` arm, `Name(t)` refers to the value of `Name` at the *current* tick before the transition applies.

```vyl
state Counter(t) : Int = 10

branch advance(delta: Int) {
  step ~> Counter(t + 1) = Counter(t) + delta
  hold ~> Counter(t + 1) = Counter(t)
}

fn main() {
  advance(5)
  advance(10)
}
```

At `t = 0`, `Counter(t)` is `10`, so `step` produces `Counter(1) = 15`. At `t = 1`, `Counter(t)` is `15`, so `step` produces `Counter(2) = 25`.

## Reading `Name(t - 1)` for Deltas & Momentum

Constraints and transitions can also inspect `Name(t - 1)` to compare the current frame against the previous frame—for instance, to forbid sudden jumps in a ledger or sensor stream:

```vyl
state Reading(t) : Int = 50

constraint SmoothChange {
  forall t: Reading(t) - Reading(t - 1) <= 20
}

branch sample(next_val: Int) {
  record ~> Reading(t + 1) = next_val
}

fn main() {
  sample(65)
}
```

At `t = 0`, `t - 1` safely clamps to frame `0` so `Reading(0) - Reading(0) == 0 <= 20`, avoiding any out-of-bounds read at origin.

## Concrete Tick Indexing in `test` Blocks

Inside `test` blocks, you can assert against exact numbered ticks such as `Balance(0)`, `Balance(1)`, or `Balance(2)`:

```vyl
state Balance(t) : Int = 1000

constraint NonNeg { forall t: Balance(t) >= 0 }

branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

test verify_two_steps {
  settle(400)
  settle(400)
  assert Balance(2) >= 0
}
```

## Edge Cases

- **No future peeks**: Inside a `t -> t + 1` transition, you can read `t` and `t - 1`, never `t + 2`. Causality always flows forward during evaluation.
