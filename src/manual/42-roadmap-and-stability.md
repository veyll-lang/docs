---
group: Guarantees & Spec
title: Roadmap & Stability
---

# Roadmap & Long-Term Stability

Veyll 1.0 marks the transition from experimental temporal research into a stable, production-ready toolchain. This page outlines the milestones that shaped 1.0 and the compatibility guarantees you can rely on going forward.

## Release Evolution (`v0.2` → `v1.0.1`)

| Milestone | Key Capabilities Delivered |
|---|---|
| **v0.2 · Core Lattice** | `state Name(t)`, `constraint`, `branch`, reversible `~>` transitions, and basic timeline pruning |
| **v0.4 · Rich Domain Types** | `struct`, `enum`, exhaustive `match`, bounded `for` loops, `use` imports, and pure `fn` helpers |
| **v0.6 · Loom & Supply Chain** | Three-class Loom registry (`Knot`, `Strand`, `Weave`), `veyl.lock`, canonical `.vylpkg`, and `loom-tlog` |
| **v0.8 · Trace & VS Code** | `.vyltrace` query language, `trace-tui`, offline `trace-web`, `veyl-lang.veyll` extension, and DAP reverse-stepping |
| **v1.0.0 / v1.0.1 GA** | Stabilized EBNF grammar, SMT-LIB2 `veylc verify`, Wasm/C99 targets, and 128/128 conformance suite |

## Semantic Versioning & Compatibility Guarantees

Veyll follows strict Semantic Versioning (`MAJOR.MINOR.PATCH`):

1. **Source Compatibility**: Any `.vyl` program that compiles and verifies under `1.0.x` will continue to compile and verify under all future `1.y.z` releases without breaking syntax or type changes.
2. **State Hash Stability**: The canonical `StateHash` BLAKE3 framing (`veyll.frame.v1`) is frozen for the entire `1.x` series. A timeline verified today will produce the exact same state hash on `1.9.0`.
3. **`.vyltrace` Forward Compatibility**: Portable `.vyltrace` bundles include an explicit schema version header and can be migrated cleanly across major versions with `veyl migrate`.
4. **Edition Opt-In**: Any future syntax refinements will ship behind an explicit `edition = "2028"` opt-in in `veyl.toml`, never breaking existing `edition = "2026"` workspaces.

## Conformance Suite & Audits

Every Veyll release must pass:
- **128/128 Temporal Conformance Tests**: Covering lexical edge cases, type judgements, quantifier pruning, convergence, and `test`/`assert` semantics.
- **Cross-Platform Determinism Matrix**: Verifying bit-identical BLAKE3 digests across Linux, macOS, and Windows.
- **Accessibility & CLI Audit (`veyl audit`)**: Ensuring WCAG 2.1 AA contrast and non-color-only (`●` / `▲` / `✕`) indicators across all terminal, web, and editor surfaces.
