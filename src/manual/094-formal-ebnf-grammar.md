---
group: Formal Spec
title: Formal EBNF Grammar
---

# Formal EBNF Grammar

The Veyll surface syntax is designed to be LL(k) unambiguous, free of context-sensitive lexer hacks, and fast to parse in a single deterministic pass (`veyl-syntax`). This page specifies the complete normative grammar for Veyll 1.0.x.

## Top-Level Compilation Unit

A `.vyl` file is a sequence of top-level declarations (`Item*`). Order of `state`, `constraint`, `invariant`, `struct`, `enum`, `fn`, `branch`, and `test` declarations is flexible; the compiler resolves all top-level symbols before lowering to HIR so forward references inside `fn` and `branch` work cleanly without header files.

```ebnf
Program        ::= Item*
Item           ::= UseDecl
                 | StructDecl
                 | EnumDecl
                 | StateDecl
                 | ConstraintDecl
                 | FnDecl
                 | BranchDecl
                 | TransitionDecl
                 | TestDecl

UseDecl        ::= "use" Path
Path           ::= Ident ("::" Ident)*
```

## Data Declarations (`struct`, `enum`)

Product and sum types must be finite and acyclic in layout so every frame size is statically known at compile time.

```ebnf
StructDecl     ::= "struct" Ident "{" FieldList? "}"
FieldList      ::= Field ("," Field)* ","?
Field          ::= Ident ":" Type

EnumDecl       ::= "enum" Ident "{" VariantList? "}"
VariantList    ::= Variant ("," Variant)* ","?
Variant        ::= Ident ("(" TypeList ")")?
TypeList       ::= Type ("," Type)*
```

## Temporal State & Constraint Rules

Every `state` binds a single tick parameter `(t)` and requires an explicit type and initial origin expression. Constraints and invariants bind a quantifier (`forall` or `exists`), an optional half-open range `a..b`, and a pure boolean predicate.

```ebnf
StateDecl      ::= "state" Ident "(" Ident ")" ":" Type "=" Expr

ConstraintDecl ::= ("constraint" | "invariant") Ident "{"
                   ("forall" | "exists") Ident ("in" Range)? ":" Expr
                   "}"
Range          ::= Expr ".." Expr
```

## Branches, Transitions & Functions

Branches introduce named reversible arms (`~>`). Each arm either assigns a single `State(t + 1)` target or opens a braced atomic block `{ Assign+ }` where all right-hand expressions evaluate against frame `t`.

```ebnf
BranchDecl     ::= "branch" Ident ("(" ParamList? ")")? "{" Arm+ "}"
TransitionDecl ::= "transition" Ident ("(" ParamList? ")")? "{" Arm "}"
Arm            ::= Ident "~>" (Assign | "{" Assign+ "}")
Assign         ::= Ident "(" Expr ")" "=" Expr

FnDecl         ::= "fn" Ident "(" ParamList? ")" (":" Type)? Block
ParamList      ::= Param ("," Param)* ","?
Param          ::= Ident ":" Type
```

## Statements & Expressions

Inside `fn` and `test` blocks, statements are strictly structured with explicit braces. Loops are bounded to integer ranges (`for i in start..end`), and `match` expressions require exhaustive coverage of the scrutinee's variants.

```ebnf
Block          ::= "{" Stmt* "}"
Stmt           ::= "let" Ident (":" Type)? "=" Expr
                 | "return" Expr?
                 | "if" Expr Block ("else" (Block | IfStmt))?
                 | "for" Ident "in" Range Block
                 | "assert" Expr
                 | Expr

Expr           ::= MatchExpr | BinaryExpr | UnaryExpr | Primary
MatchExpr      ::= "match" Expr "{" MatchArm ("," MatchArm)* ","? "}"
MatchArm       ::= Pattern "=>" Expr
Primary        ::= Literal
                 | Ident ("(" ArgList? ")")?
                 | Ident "{" FieldInitList? "}"
                 | Path
                 | "(" Expr ")"
```

## Conformance Rules for Parsers

1. **Nested block comments**: Any compliant lexer must track comment nesting depth (`/* /* */ */`) and emit a span error if EOF is reached at depth `> 0`.
2. **UTF-8 & BOM rejection**: A compliant parser rejects invalid UTF-8 byte sequences and rejects a leading UTF-8 BOM (`0xEF 0xBB 0xBF`) with diagnostic `E001`.
3. **Deterministic AST serialization**: AST nodes are serialized in source order with `BTreeMap`-ordered attribute maps so `veylc emit-ir` produces identical JSON across all host platforms.
4. **No ambiguous dangling `else`**: Because every `if` and `else` body requires braces `{ ... }`, the grammar is completely free of shift/reduce ambiguities.
5. **Reserved keyword enforcement**: All 22 reserved keywords are rejected as `Ident` tokens everywhere except after `.` in field projections if explicitly permitted by future editions; in Veyll 1.0, keywords are strictly reserved in all identifier positions.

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
