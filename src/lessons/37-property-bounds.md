---
title: Property Sweeps
group: Testing & Verification
cmd: veyl test
level: Core
duration: 5 min
hint: Adjust one transition or constraint value and run `veyl test` to observe the updated solver trace.
summary: Test multiple inputs inside a single test block.
---

### Everyday Intuition

Instead of one example, test both safe and unsafe edges side by side.

### Walkthrough

Test multiple inputs inside a single test block. Run `veyl test` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl test`.

```vyl
state Vault(t) : Int = 500
constraint Floor { forall t: Vault(t) >= 100 }
branch draw(n: Int) {
  take ~> Vault(t + 1) = Vault(t) - n
  hold ~> Vault(t + 1) = Vault(t)
}
test "vault stays above floor" {
  draw(200)
  assert Vault(1) == 300
}
fn main() { draw(200) }
```
