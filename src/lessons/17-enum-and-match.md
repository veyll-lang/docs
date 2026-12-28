---
title: Enums & Match
group: Types & Logic
cmd: veyl run
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl run` to watch how the solver reacts.
summary: Dispatch cleanly over tagged enum variants.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

An `enum` defines a closed set of variants—either unit variants like `Hold` or payload-carrying variants like `Release(Int)`.

`match` is checked for exhaustiveness at compile time: if you forget to handle any variant, `veylc` rejects the program before it runs.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl run`, and inspect the diagnostic output and timeline hash.

```vyl
enum Mode { Hold, Release(Int) }
state Escrow(t) : Int = 1000
constraint NonNeg { forall t: Escrow(t) >= 0 }
branch release(amt: Int) {
  commit ~> Escrow(t + 1) = Escrow(t) - amt
}
fn pick(m: Mode) : Int {
  return match m { Mode::Hold => 0, Mode::Release(x) => x }
}
fn main() {
  release(pick(Mode::Release(400)))
}
```
