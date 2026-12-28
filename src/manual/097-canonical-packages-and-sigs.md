---
group: Formal Spec
title: Canonical .vylpkg & Signatures
---

# Canonical `.vylpkg` & Signatures

Supply-chain trust in Veyll Loom rests on a simple principle: **if you build the same package from the same source commit, you must get the exact same `.vylpkg` byte stream**—and every published archive must carry verifiable cryptographic proof of both who built it and what invariants it passed.

## Canonical `.vylpkg` Archive Layout

A `.vylpkg` file is a deterministic Zstandard-compressed POSIX tar archive (`tar.zst`). To guarantee bit-identical archives across operating systems, `loom pack` enforces six normalization rules on every entry:

| Field / Property | Canonical Rule |
|---|---|
| Entry order | Sorted strictly in lexicographical UTF-8 byte order (`BTreeSet<Path>`) |
| Modification time (`mtime`) | Fixed to `0` (`1970-01-01T00:00:00Z`) |
| Ownership (`uid` / `gid` / names) | Zeroed (`uid = 0`, `gid = 0`, empty `uname` / `gname`) |
| File mode (`mode`) | Normalized to `0644` (regular files) or `0755` (directories/executables) |
| Line endings | Text files (`.vyl`, `.toml`, `.md`, `.json`) normalized to LF (`\n`) |
| Zstd compression | Deterministic single-threaded frame with fixed window log and checksum |

### Standard Archive Contents

```text
@veyll-ledger-1.4.2.vylpkg
├── META/
│   ├── manifest.json       # Canonical JSON of veyl.toml + resolved class (knot|strand|weave)
│   └── proofs.json         # SMT solver receipts & invariant hashes for exported invariants
├── src/
│   └── main.vyl            # Source modules
└── veyl.toml               # Original package manifest
```

## `META/proofs.json` SMT Receipts

Whenever a package exports `invariant` contracts, `loom pack` invokes `veylc verify` and embeds the resulting proof certificates inside `META/proofs.json`. Each receipt records:
- The invariant name and canonical AST digest
- The SMT solver backend version and result (`unsat` / `verified`)
- The BLAKE3 digest of the verified source files

This lets downstream consumers verify invariant proofs offline using `loom audit --tlog` without re-running expensive symbolic proofs from scratch.

## Cryptographic Signatures (Ed25519 + OIDC + M-of-N)

Publishing to Veyll Loom requires two layers of cryptographic provenance:

1. **Maintainer Ed25519 Signature**: The `.vylpkg` BLAKE3 digest is signed with the publisher's Ed25519 key.
2. **OIDC Workload Provenance**: CI publishers (such as GitHub Actions) attach a short-lived OIDC identity token binding the artifact to an exact repository, tag, and commit SHA.
3. **Optional M-of-N Multi-Sig**: High-assurance Weaves (such as financial ledgers) can configure `[security] threshold = "2-of-3"` in `veyl.toml`, requiring `M` distinct maintainer Ed25519 signatures before `loom publish` accepts the release.

## `loom-tlog` Merkle Transparency Log

Every accepted `.vylpkg` publication is appended to **`loom-tlog`**, an append-only BLAKE3 Merkle transparency log. Each entry receives a monotonic `tlog_index` (recorded in `veyl.lock`) and a cryptographic inclusion proof, ensuring that neither the registry nor a compromised mirror can silently swap or backdate a published package.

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
