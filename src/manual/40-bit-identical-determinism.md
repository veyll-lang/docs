---
group: Guarantees & Spec
title: Bit-Identical Determinism
---

# Bit-Identical Determinism

A core promise of Veyll is **cross-platform bit-identical determinism**: if two engineers run `veyl check`, `veyl run`, or `veylc build` on the same `.vyl` source and `veyl.lock`—one on x86_64 Linux, another on Apple Silicon macOS, and a third on Windows—every byte of output, every `.vyltrace` frame, and every 256-bit BLAKE3 state hash is guaranteed to match.

## Why Conventional Tools Drift

Most compilers and runtimes leak subtle nondeterminism into their outputs:
- **Randomized hash tables**: Rust's `HashMap` and Go's `map` randomize iteration order per process using `RandomState` seeds, causing serialized IR or trace branches to shuffle between runs.
- **Floating-point contraction & NaNs**: FMA instructions or differing NaN payloads across architectures can alter bit patterns.
- **Ambient environment**: Reading wall-clock timestamps, PIDs, temporary directory paths, or thread completion order changes outputs across machines.

## The Five Determinism Invariants

Veyll enforces five strict invariants across `veyl-syntax`, `veyl-hir`, `veyl-solver`, and `veyl-runtime`:

### 1. Ordered Collections Everywhere (`BTreeMap` / `BTreeSet`)
Unordered hash maps (`HashMap`, `HashSet`) are forbidden in all compiler and solver data structures whose iteration order can affect IR lowering, branch expansion, constraint checking, or serialization. Every symbol table, state frame, and branch queue uses deterministic `BTreeMap` / `BTreeSet` ordering keyed lexicographically or by canonical `TimelineId`.

### 2. Canonical Timeline Expansion Order
When a `branch` with arms `[a_0, a_1, ..., a_{k-1}]` forks an active timeline, child trajectories are enqueued strictly in arm declaration order (`0 .. k-1`). When two timelines converge (`▲ CONVERGED`), the canonical survivor is always the lexicographically smallest `TimelineId`, ensuring identical trace trees and convergence arrows on every run.

### 3. Canonical BLAKE3 State Hashing
At each tick `t`, a timeline's state hash is computed by feeding canonical length-prefixed frames into **BLAKE3-256**:

```text
StateHash(frame_t) = BLAKE3(
  "veyll.frame.v1" || 0x00 ||
  u64_le(t) ||
  u32_le(num_states) ||
  for each (name, value) in BTreeMap<StateName, Value>:
    u32_le(len(name)) || utf8(name) || tag(value) || canonical_bytes(value)
)
```

Canonical value encodings:
- `Int(v)`: tag `0x01` followed by 8-byte little-endian two's complement (`i64::to_le_bytes`).
- `Float(v)`: tag `0x02` followed by 8-byte IEEE-754 little-endian bits with `-0.0` normalized to `+0.0` (`0x0000000000000000`).
- `Bool(b)`: tag `0x03` followed by `0x00` (`false`) or `0x01` (`true`).
- `String(s)`: tag `0x04` followed by `u32_le(len(s))` and raw UTF-8 bytes.

### 4. Zero Ambient Inputs
`.vyl` programs cannot read `SystemTime`, environment variables, random number generators, or filesystem paths. Any external input must enter explicitly as typed arguments or initial state before verification begins.

### 5. Path-Independent Diagnostics & Traces
Temporary paths or absolute workspace prefixes are stripped and normalized to project-relative POSIX-style paths (`src/main.vyl`) before hashing or emitting `.vyltrace` bundles.

## Conformance Verification

Every release of Veyll runs a cross-architecture determinism suite comparing full `.vylc`, `.vyltrace`, and BLAKE3 outputs across `x86_64-unknown-linux-gnu`, `aarch64-apple-darwin`, and `x86_64-pc-windows-msvc`. Any single-bit divergence fails the release gate.
