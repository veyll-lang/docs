---
group: Loom, Trace & VS Code
title: Loom: Knot, Strand & Weave
---

# Veyll Loom: Three Package Types

Veyll Loom is the content-addressed package registry for `.vyl` modules. Rather than mixing tiny helper rules and full domain libraries into one flat bucket, Loom organizes every package into exactly **three classes**:

| Class | Role | Examples |
|---|---|---|
| **Knot** | Standalone rules and invariants with zero mutable state | `@veyll/non-neg`, `@veyll/conservation` |
| **Strand** | Time-aware data structures and reversible branching primitives | `@core/temporal-map`, `@veyll/quorum` |
| **Weave** | Complete, verified domain libraries and math kernels | `@veyll/ledger`, `@veyll/temporal-math` |

## Choosing the Right Class

- Author a **Knot** when you want to share reusable `invariant` contracts across projects.
- Author a **Strand** when you are building a general-purpose temporal collection or protocol primitive.
- Author a **Weave** when you are shipping a complete domain module with `state`, `invariant`, and `branch` logic.

```bash
loom init --class weave
loom add @veyll/ledger@1.4.2
```

- **Loom Registry**: [veyll-lang.github.io/loom](https://veyll-lang.github.io/loom/)
- **Loom Source**: [github.com/veyll-lang/loom](https://github.com/veyll-lang/loom)
