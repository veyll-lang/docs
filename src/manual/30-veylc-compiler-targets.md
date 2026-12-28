---
group: CLI & Compiler
title: veylc Targets & IR
---

# `veylc` Compiler Targets & IR

While `veyl` is the everyday developer CLI, `veylc` is the underlying compiler binary. You can invoke `veylc` directly to inspect intermediate representations (HIR/MIR), export SMT-LIB2 proofs, or compile to bytecode, WebAssembly, and native C99.

## Inspection Commands

| Command | Output |
|---|---|
| `veylc check <file.vyl>` | Parse and type-check without running full branch search |
| `veylc solve <file.vyl>` | Solve temporal constraints across all branches |
| `veylc emit-ir <file.vyl>` | Emit lowered High-level IR (HIR) as JSON |
| `veylc emit-mir <file.vyl>` | Emit Mid-level IR (MIR) as JSON |
| `veylc emit-smt2 <file.vyl>` | Emit an SMT-LIB2 verification script |
| `veylc verify <file.vyl>` | Symbolically verify invariants via the SMT backend |

## Compilation Targets (`veylc build`)

`veylc build` compiles a `.vyl` program into portable or native artifacts:

```bash
veylc emit-smt2 src/main.vyl > proof.smt2
veylc build --target wasm32 src/main.vyl
veylc build --target c99 src/main.vyl
```

Supported targets include `.vylc` bytecode, `wasm32` (`.wasm`), and standalone C99 (`.c`).
