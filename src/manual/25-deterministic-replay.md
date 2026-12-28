---
group: Branching & Replay
title: Deterministic Replay
---

# Deterministic Replay

Once `veyl check` verifies a timeline, it seals the trajectory with a 256-bit BLAKE3 state hash—printed in compact form like `0xedc5..27e0` alongside the full 64-character hex digest.

## Portable `.vyltrace` Bundles

A `.vyltrace` file captures:
- The source module digest
- Every frame from `t = 0` through `t = N`
- All `constraint` / `invariant` evaluations and pruned branches
- The final BLAKE3 state hash

Because `.vyltrace` is self-contained and platform-independent, you can send a failing or verified trace from CI to a teammate's laptop and replay it identically:

```bash
veyl trace src/main.vyl
veyl replay run.vyltrace
```

## Why Replay Never Drifts

Conventional record-and-replay tools struggle with thread scheduling, system clocks, and randomized hash maps. Veyll eliminates all three sources of drift at the language level:
- No wall-clock reads inside `.vyl`
- No ambient randomness
- Strictly ordered `BTreeMap` / `BTreeSet` storage in the runtime

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
}
```

Every time you run `veyl run` on this file—today or a year from now—it produces the exact same state hash.
