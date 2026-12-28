---
group: Formal Spec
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

## Normative Invariants & Mathematical Model

Every compliant Veyll 1.0 implementation (`veylc`, `veyl-solver`, `veyl-runtime`, and `loom`) must satisfy three non-negotiable invariants:

1. **Referential Purity at Frame `t`**: No expression evaluated at logical tick `t` may observe side effects from host I/O, wall-clock time, OS entropy, or uninitialized memory. Given identical source bytes, dependency lockfile, and input arguments, frame evaluation is a pure mathematical function.
2. **Causal Monotonicity**: Every transition step maps a well-typed frame `sigma_t` to `sigma_{t+1}` solely through `~>` arms. Backward references `X(t - k)` are defined only when `t >= k`; out-of-range lookbacks are clamped or rejected statically according to the type judgement rules.
3. **Canonical Ordering**: All symbol tables, AST attribute maps, HIR/MIR blocks, SMT assertions, and tar archive entries are ordered lexicographically using `BTreeMap` and `BTreeSet` with UTF-8 byte order.

| Property | Normative Requirement | Verification Artifact |
|---|---|---|
| Byte Encoding | Strict UTF-8 without BOM (`0xEF 0xBB 0xBF` rejected) | Diagnostic `E001` |
| Line Endings | Normalized to LF (`0x0A`) prior to hashing | BLAKE3 source digest |
| Collection Order | Deterministic `BTreeMap` / `BTreeSet` iteration | `veylc emit-ir` diff |
| Receipt Integrity | 256-bit BLAKE3 root + optional Ed25519 signature | `.vylproof` / `loom-tlog` |

## Worked Derivation & Canonical Layout

Consider a two-state ledger step from `t = 0` to `t = 1` under `constraint NonNeg { forall t: Balance(t) >= 0 }`:

```text
Frame sigma_0:
  Balance = 1000 (Int64)
  Locked  = false (Bool)
  Hash_0  = BLAKE3("VEYLL_FRAME_V1" || u64_le(0) || len_prefixed_btreemap(sigma_0))

Candidate Arm commit(400):
  Pre-condition:  t = 0, Balance(0) = 1000
  Post-frame:     Balance(1) = 600, Locked(1) = false
  SMT Query:      (assert (>= (- 1000 400) 0))  --> SAT (● VERIFIED)
  Hash_1          = BLAKE3("VEYLL_FRAME_V1" || u64_le(1) || Hash_0 || len_prefixed_btreemap(sigma_1))

Candidate Arm commit(1400):
  Pre-condition:  t = 0, Balance(0) = 1000
  Post-frame:     Balance(1) = -400, Locked(1) = false
  SMT Query:      (assert (>= (- 1000 1400) 0)) --> UNSAT (✕ PRUNED at t=1, got -400)
```

Every integer field in the canonical binary frame is encoded in **little-endian two's complement** (`i64_le`), booleans as single bytes (`0x00` or `0x01`), strings as `u32_le(byte_len) || utf8_bytes`, and floats in IEEE-754 binary64 with canonical quiet-NaN normalization (`0x7ff8000000000000`).

## Conformance & Rejection Matrix

Any alternative compiler frontend, solver backend, or registry mirror claiming Veyll 1.0 compatibility must pass these conformance checks:

| Check ID | Subject | Expected Outcome |
|---|---|---|
| `CONF-01` | Cross-OS hash parity | Identical `.vyltrace` and `.vylpkg` BLAKE3 digests on Linux x86_64, macOS arm64, and Windows x86_64 |
| `CONF-02` | Causality violation | Compile-time rejection when `State(t + 1)` appears on the RHS of a transition assignment |
| `CONF-03` | Unordered map leak | Zero dependence on pointer addresses, process PIDs, or filesystem directory enumeration order |
| `CONF-04` | Archive canonicalization | All `.vylpkg` tar headers carry `mtime = 0`, `uid = 0`, `gid = 0`, and sorted POSIX paths |
| `CONF-05` | Pruned counterexample | `✕ PRUNED` diagnostics always report the earliest violating tick `t` and concrete witness values |

## Edge-Case Semantics

1. **Zero-branch programs**: A module containing `state` declarations and `fn main()` without `branch` calls executes a single linear trajectory (`#01`) of length `1` (`t = 0`) and still verifies all standing constraints at `t = 0`.
2. **Simultaneous multi-state assignment**: Within a braced `~> { ... }` block, assigning the same `State(t + 1)` twice is a static compile error (`E024: duplicate transition target`). Assigning distinct states is atomic and order-independent.
3. **Solver timeout & unknown**: If an SMT backend returns `unknown` or hits a configured resource limit, the verifier must never silently mark the trajectory `● VERIFIED`; it must emit `▲ UNKNOWN` and exit with a non-zero status in strict mode.

## Implementer Notes

- Treat domain separation strings (such as `"VEYLL_FRAME_V1"` and `"VEYLL_PKG_V1"`) as frozen protocol constants across all `1.x` patch releases.
- Whenever a new diagnostic code or IR field is added in a minor release, preserve backward-compatible JSON keys for existing `veylc emit-ir` and `veyl check --json` consumers.

## Practical Guidelines & Takeaways

For specification authors and runtime maintainers, the golden test is cross-platform parity: serialize the lowered IR and final frame hashes on at least two architectures, compare their BLAKE3 digests byte-for-byte, and reject any implementation that introduces non-deterministic iteration or host-dependent rounding.
