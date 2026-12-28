---
group: Foundations
title: Welcome to Veyll
---

# Welcome to Veyll

Most programming languages treat time as an afterthought. A variable holds one value right now, and when the next line of code runs, the previous value is overwritten. If a calculation breaks three steps later—an account balance dips below zero, a state machine skips a phase, or two concurrent transfers collide—you only discover the mistake after bad state has already been written.

Veyll takes a calmer, more deliberate approach. You describe how values change across discrete logical steps called **ticks** (`t`). You write down the rules that must never break, and the Veyll compiler tests every reachable future *before* anything is committed.

## Four Ideas at the Heart of Veyll

1. **Time is explicit**: A variable like `Balance(t)` is a timeline, not a single memory cell. Frame `t = 0` is the origin, `t = 1` is the state after one transition, and `t - 1` lets you read the prior frame directly.
2. **Rules run before commit**: Standing `constraint` and `invariant` blocks slice across every tick. Any branch that violates a rule is pruned immediately (`✕ PRUNED`) with the exact tick and value that broke it.
3. **Every transition is reversible**: The `~>` arrow records compact state deltas. In `veyl trace` or VS Code, you can step backward from `t + 1` to `t` without restarting your program.
4. **Bit-identical determinism**: Every map and set inside the compiler and runtime is strictly ordered. The same `.vyl` file produces the exact same BLAKE3 fingerprint on Linux, macOS, and Windows.

## Where Veyll Shines

Veyll is built for systems where silent corruption is unacceptable: financial ledgers, escrow workflows, consensus protocols, rate limiters, and deterministic simulations.

```vyl
state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
}
```

## How to Read This Manual

If you are new to Veyll, read **Foundations** (`Pages 01–05`) and try the interactive lessons in **Act IX**. When you are ready for exact grammar rules, CLI flags, or cryptographic package layouts, jump directly to **Language Syntax**, **CLI & Compiler**, or **Guarantees & Spec**.
