---
title: Rate Limiter
group: Constraints
cmd: veyl check
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Cap requests per window using a standing constraint.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

A rate limiter is simply an upper-bound constraint on a counter. By declaring `forall t: Requests(t) <= 3`, any sequence of 4 `handle()` calls that attempts to `allow` all 4 requests is pruned automatically.

Only timelines that `drop` at least one request survive, guaranteeing the rate limit is never exceeded.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Requests(t) : Int = 0
constraint RateLimit { forall t: Requests(t) <= 3 }
branch handle {
  allow ~> Requests(t + 1) = Requests(t) + 1
  drop  ~> Requests(t + 1) = Requests(t)
}
fn main() {
  handle()
  handle()
  handle()
  handle()
}
```
