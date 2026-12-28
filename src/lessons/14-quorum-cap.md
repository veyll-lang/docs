---
title: Quorum Cap
group: Constraints
cmd: veyl trace
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Ensure votes never exceed total cluster nodes.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

In distributed consensus, a node must never count more votes than exist in the cluster. Starting at `1` vote, two `vote(3)` calls would reach `7`, exceeding the 5-node `MaxNodes` cap.

Run `veyl trace` to watch the double-tally branch get pruned at `t = 02` while the remaining three valid timelines complete cleanly.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state Votes(t) : Int = 1
constraint MaxNodes { forall t: Votes(t) <= 5 }
branch vote(n: Int) {
  tally ~> Votes(t + 1) = Votes(t) + n
  skip  ~> Votes(t + 1) = Votes(t)
}
fn main() {
  vote(3)
  vote(3)
}
```
