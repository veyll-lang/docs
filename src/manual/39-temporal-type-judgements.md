---
group: Guarantees & Spec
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
