---
group: Temporal State
title: Writing t + 1 Transitions
---

# Writing `t + 1` Transitions

Time advances in Veyll exclusively through `~>` transitions inside `branch` and `transition` blocks. Each assignment writes to `State(t + 1)` using expressions computed from frame `t` and the arm's arguments.

## Anatomy of a Transition Assignment

```vyl
state Fuel(t) : Int = 100

constraint HasFuel {
  forall t: Fuel(t) >= 0
}

branch burn(units: Int) {
  thrust ~> Fuel(t + 1) = Fuel(t) - units
  coast  ~> Fuel(t + 1) = Fuel(t)
}

fn main() {
  burn(35)
  burn(40)
}
```

Every time `burn` is called in `main()`, the global tick counter advances by `1`:
- Before `main()`: `t = 0`, `Fuel(0) = 100`.
- First `burn(35)`: creates frame `t = 1` (`65` on `thrust`, `100` on `coast`).
- Second `burn(40)`: creates frame `t = 2` (`25`, `65`, `60`, or `100`).

## Single-Arm `transition` vs Multi-Arm `branch`

When a step has only one deterministic outcome (no fork), you can still express it cleanly as a single-arm `branch` or `transition`:

```vyl
state TickCount(t) : Int = 0

transition tick_once {
  advance ~> TickCount(t + 1) = TickCount(t) + 1
}

fn main() {
  tick_once()
  tick_once()
}
```

## Reading Updated Values Across Calls

Because `main()` sequences transitions in order, the second call sees the `t + 1` frame produced by the first call. Each active timeline maintains its own isolated history array, so two parallel branches never overwrite each other's state.

## Edge Cases

- **Cannot assign to `State(t)`**: Writing `Balance(t) = 0` inside a branch is rejected; transitions must target `State(t + 1)`.
- **Cannot mutate state inside `fn`**: Helper functions declared with `fn` are pure and cannot contain `~>` transitions. Only `branch` and `transition` blocks advance `t`.
