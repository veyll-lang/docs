---
group: VS Code & Tooling
title: TimelineDag & ProofInspector Panels
---

# TimelineDag & ProofInspector Panels

This reference chapter covers **TimelineDag & ProofInspector Panels** within the **VS Code & Tooling** track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows.

## Overview

In Veyll, state transitions are explicit, time-indexed at discrete ticks `t`, and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that branch (`✕ PRUNED`) and preserves every valid trajectory (`● VERIFIED`).

## Syntax & Semantics

```vyl
state Metric(t) : Int = 100

constraint WithinBounds {
  forall t: Metric(t) >= 0 && Metric(t) <= 1000
}

branch adjust(delta: Int) {
  apply ~> Metric(t + 1) = Metric(t) + delta
  keep  ~> Metric(t + 1) = Metric(t)
}

fn main() {
  adjust(50)
}
```

## Key Guarantees

- **Deterministic ordering**: Compiler maps and sets use ordered `BTreeMap` / `BTreeSet` structures so hashes and diagnostics never depend on hash-seed randomization.
- **Reversible transitions**: Every `~>` step records an exact delta, allowing `veyl trace` and the VS Code DAP debugger to step forward and backward across ticks.
- **Three Loom classes**: Shared dependencies are organized strictly into **Knot** (rules), **Strand** (temporal data structures), and **Weave** (verified domain modules).

## Verification Workflow

```bash
veyl check --timeline=all main.vyl
veyl run --replay=latest main.vyl
```

See the interactive lessons in **Act IX** to experiment with live changes and inspect the resulting BLAKE3 trajectory hashes.
