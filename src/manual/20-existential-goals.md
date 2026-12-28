---
group: Constraints & Solver
title: Existential Goals (exists t)
---

# Existential Goals (`exists t`)

Universal rules (`forall t:`) express **safety**: *"nothing bad ever happens."* Existential rules (`exists t:`) express **liveness**: *"something good eventually happens."*

Use `exists t:` when a valid timeline must reach a target milestone at least once before finishing—such as completing a handshake, clearing a debt, or reaching a settled state.

## Syntax & Behavior

```vyl
state Phase(t) : Int = 0

constraint ValidPhase {
  forall t: Phase(t) >= 0 && Phase(t) <= 2
}

constraint ReachedCommit {
  exists t: Phase(t) == 2
}

branch handshake {
  advance ~> Phase(t + 1) = Phase(t) + 1
  stay    ~> Phase(t + 1) = Phase(t)
}

fn main() {
  handshake()
  handshake()
}
```

In this example:
- `stay -> stay` ends at `Phase = 0`. It never breaks `ValidPhase`, but it never satisfies `ReachedCommit`, so it is pruned at the end of the horizon.
- `advance -> advance` reaches `Phase = 2` at `t = 2`, satisfying both `ValidPhase` and `ReachedCommit` (`● VERIFIED`).

## When `exists t` Is Evaluated

Unlike `forall t:` (which prunes a branch the instant a tick violates it), `exists t:` cannot prune a timeline mid-flight because a later tick might still satisfy the goal. Instead, `veyl-solver` checks `exists t:` once a timeline reaches the end of its horizon: if no tick `0..=T` satisfied the predicate, the timeline is pruned.

## Combining Safety and Liveness

The strongest specifications pair one `forall t` safety rule with one `exists t` liveness rule:

| Rule Kind | Quantifier | Question Answered | Pruned When |
|---|---|---|---|
| Safety | `forall t:` | Does it stay safe at every step? | Immediately on violation |
| Liveness | `exists t:` | Does it reach the goal at least once? | At end of horizon if never met |

## Edge Cases

- **Origin counts**: If frame `t = 0` already satisfies `exists t: P(t)`, the goal is met immediately for every timeline starting from that origin.
- **Unreachable goal**: If no sequence of branch arms can reach the target within the ticks in `main()`, all timelines are pruned and `veyl check` exits with status `1`.
