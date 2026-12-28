---
group: Formal Spec
title: Temporal Type Judgements
---

# Temporal Type Judgements

Veyll's type checker (`veyl-hir`) verifies not only *what* type a value has (`Int`, `Float`, `Bool`, `String`, `Struct`, `Enum`), but also *when* that value is valid to read or write. Every expression carries a **temporal index judgement**:

```text
Γ ; τ_ctx ⊢ e : T @ κ
```

Here, `Γ` maps local bindings and state declarations to their types, `τ_ctx` denotes the current execution context (`Origin`, `Transition`, `Constraint`, `PureFn`, or `Test`), `T` is the value type, and `κ` is the temporal phase (`Pure`, `Current(t)`, `Prior(t - 1)`, `Next(t + 1)`, or `Concrete(k)`).

## Temporal Phase Rules

### 1. Origin Initializers (`Origin`)
At `t = 0`, state initializers must be **pure** (`Pure`)—they cannot reference another `state` at `t` or `t - 1` because origin initialization order must remain completely independent of declaration order:

```text
  Γ ⊢ e : T @ Pure
────────────────────────────────────────  [T-StateInit]
  ⊢ state S(t) : T = e  ok
```

### 2. Transition Reads and Writes (`Transition`)
Inside a `~>` arm, expressions on the right-hand side of `=` may read `S(t)` (`Current(t)`) and `S(t - 1)` (`Prior(t - 1)`), plus pure functions and arm parameters. The left-hand side **must** target `S(t + 1)` (`Next(t + 1)`):

```text
  S : State<T> ∈ Γ    Γ ; Transition ⊢ e : T @ {Pure, Current(t), Prior(t-1)}
───────────────────────────────────────────────────────────────────────────────  [T-TransAssign]
  Γ ; Transition ⊢ S(t + 1) = e  ok
```

Attempting to write `S(t) = e` or `S(t + 2) = e` fails type checking with diagnostic `E204` (invalid temporal write target).

### 3. Pure Functions (`PureFn`)
Functions declared with `fn` execute in `PureFn` context. They may only read their own parameters and local `let` bindings. Accessing any `state` symbol directly inside `fn` (other than `fn main()`) is rejected with diagnostic `E207` so helper logic remains reusable and side-effect-free.

### 4. Quantified Constraints (`Constraint`)
Inside `constraint` and `invariant` blocks, the bound tick variable `t` has type `Tick` and enables `S(t)` and `S(t - 1)` lookups. The overall body expression must unify strictly to `Bool`:

```text
  Γ, t : Tick ; Constraint ⊢ P : Bool @ {Pure, Current(t), Prior(t-1)}
───────────────────────────────────────────────────────────────────────  [T-Constraint]
  Γ ⊢ constraint C { forall t: P }  ok
```

### 5. Concrete Indexing in `test` Blocks (`Test`)
In `test` blocks, `assert` statements evaluate after the preceding branch calls have expanded to horizon `N`. Consequently, `S(k)` is valid for any non-negative integer literal `k` (`Concrete(k)`), where out-of-bounds `k > N` triggers a static or test-time bounds error.

## Exhaustiveness & Totality

1. **Exhaustive `match`**: Every `enum` scrutinised by `match` must cover 100% of its variants; wildcard `_` arms are permitted as a catch-all.
2. **Checked `Int` & Finite `Float`**: Division by zero (`x / 0` or `x % 0`), signed 64-bit overflow (`i64::MIN / -1`, `i64::MAX + 1`), and non-finite `Float` results (`NaN`, `±Inf`) are treated as runtime/solver traps that immediately mark the offending trajectory invalid rather than producing undefined behavior.
3. **Bounded Loops**: `for i in a..b` requires `a : Int` and `b : Int`, guaranteeing finite iteration count `max(0, b - a)` at every call site.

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
