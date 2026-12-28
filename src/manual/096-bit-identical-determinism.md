---
group: Formal Spec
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
