---
title: Structs in Veyll
group: Types & Logic
cmd: veyl run
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl run` to watch how the solver reacts.
summary: Group fields cleanly with struct.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

`struct` lets you group named, typed fields into an immutable value record. Every field must be initialized when constructing a struct literal, so there are no uninitialized fields or `null` values.

Here `Transfer` bundles `from` and `amount`, and `main()` passes `tr.amount` cleanly into the `apply` branch.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl run`, and inspect the diagnostic output and timeline hash.

```vyl
struct Transfer { from: String, amount: Int }
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch apply(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
}
fn main() {
  let tr = Transfer { from: "treasury", amount: 300 }
  apply(tr.amount)
}
```
