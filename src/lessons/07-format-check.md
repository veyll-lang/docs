---
title: Formatting Check
group: Foundations
cmd: veyl fmt
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl fmt` to watch how the solver reacts.
summary: Verify canonical Veyll formatting with veyl fmt.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

Clean formatting prevents noisy diffs in code reviews. `veyl fmt` enforces canonical 2-space indentation, consistent spacing around `~>` and `:`, and normalized LF line endings.

In CI pipelines, `veyl fmt --check` exits with `0` if your files match canonical style and `1` if formatting is needed.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl fmt`, and inspect the diagnostic output and timeline hash.

```vyl
state Counter(t) : Int = 0

branch inc(n: Int) {
  step ~> Counter(t + 1) = Counter(t) + n
}

fn main() {
  inc(1)
}
```
