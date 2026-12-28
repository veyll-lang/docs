---
group: Branching & Replay
title: Forking with branch
---

# Forking with `branch`

A `branch` block declares two or more candidate transitions that fork execution at tick `t`. Instead of guessing which path a concurrent or distributed system might take, you list the possible outcomes explicitly—for example, `commit` vs `revert`, `accept` vs `reject`, or `buy` vs `restock`.

## Multi-Arm Branching

A `branch` is not limited to two arms. You can declare as many arms as the domain requires:

```vyl
state Stock(t) : Int = 10

constraint InStock {
  forall t: Stock(t) >= 0
}

branch order {
  buy_one ~> Stock(t + 1) = Stock(t) - 1
  buy_six ~> Stock(t + 1) = Stock(t) - 6
  restock ~> Stock(t + 1) = Stock(t) + 5
}

fn main() {
  order()
  order()
}
```

With 3 arms called twice, the solver explores `3 × 3 = 9` trajectories. When `buy_six` runs twice (`10 → 4 → -2`), `InStock` catches the negative inventory at `t = 02` and prunes that single branch while keeping all 8 valid paths.

## Parameterized Branches

Branches accept typed parameters just like `fn`, allowing you to reuse the same `commit / revert` pattern with different amounts across `main()`:

```vyl
state Votes(t) : Int = 0

constraint QuorumCap {
  forall t: Votes(t) <= 5
}

branch cast(n: Int) {
  accept ~> Votes(t + 1) = Votes(t) + n
  reject ~> Votes(t + 1) = Votes(t)
}

fn main() {
  cast(3)
  cast(3)
}
```

## Edge Cases

- **Single-arm `branch`**: Legal, though `transition` communicates intent more clearly when there is no fork.
- **Empty `branch`**: A `branch` block with zero arms is a compile error because it cannot advance time.
