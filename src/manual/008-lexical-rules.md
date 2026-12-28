---
group: Language Syntax & Types
title: Lexical Rules & Comments
---

# Lexical Rules & Comments

Every `.vyl` source file is a UTF-8 text stream. The lexer (`veyl-syntax`) turns that stream into a deterministic sequence of tokens, recording exact `line:col` spans so diagnostics point directly to the offending token.

## Encoding & Line Endings

Source files must be valid UTF-8. While the compiler accepts both LF (`\n`) and CRLF (`\r\n`) during local development, canonical packaging and BLAKE3 hashing always normalize line endings to LF (`\n`). A leading UTF-8 BOM is rejected so two identical-looking files never produce different hashes.

## Whitespace & Separators

Spaces, tabs, and newlines separate adjacent tokens and carry no semantic indentation rules—blocks are delimited explicitly by braces `{ ... }`. Unlike whitespace-sensitive languages, moving a block across lines never alters its meaning.

## Comments

Veyll provides three comment forms:

1. **Line comments (`//`)**: Ignore everything until the end of the line.
2. **Documentation comments (`///`)**: Attached to the declaration immediately following them and extracted by `veyl doc` and `veylc doc` into Markdown or HTML reference pages.
3. **Block comments (`/* ... */`)**: Span multiple lines and **nest cleanly**, so you can comment out a region that already contains a block comment without syntax errors.

```vyl
/// Tracks the remaining funds in the primary vault.
/// Guaranteed non-negative across all verified timelines.
state Balance(t) : Int = 1000

/* Outer block comment
   /* Nested comment explaining the temporary ceiling */
   constraint Ceiling { forall t: Balance(t) <= 100000 }
*/
constraint NonNeg {
  forall t: Balance(t) >= 0
}

fn main() { }
```

## Numeric & String Literals

### Integer Literals (`Int`)
Base-10 signed 64-bit integers (`0`, `42`, `-100`). Underscores are allowed between digits for readability (`1_000_000`). Leading zeros are permitted, though `veyl fmt` normalizes formatting.

### Floating-Point Literals (`Float`)
Decimal numbers containing a dot and at least one fractional digit (`0.25`, `-1.57`, `3.14159`). `NaN` and `Infinity` literals do not exist in Veyll so arithmetic remains deterministic across CPUs.

### Boolean & String Literals
Booleans are `true` and `false`. Strings are double-quoted UTF-8 sequences (`"treasury"`, `"node-01"`) supporting standard escapes (`\"`, `\\`, `\n`, `\t`).

```vyl
struct Account {
  owner: String,
  balance: Int,
}

state Ledger(t) : Int = 1_000

fn main() {
  let acct = Account { owner: "treasury\nmain", balance: 1_000 }
}
```

## Common Lexical Mistakes

- **Missing fractional digit on `Float`**: Writing `1.` without a trailing digit is a syntax error; write `1.0`.
- **Single quotes for strings**: Veyll reserves double quotes `"..."` for strings.
- **Unclosed block comments**: Every `/*` requires a matching `*/` because block comments nest.

## Mental Model & Design Rationale

This chapter builds on Veyll's central rule: *make time and rules explicit so illegal states become unrepresentable before execution*. Rather than hiding mutations behind implicit callbacks or ambient global state, every declaration makes its inputs, its tick boundary (`t` versus `t + 1`), and its failure condition visible to both the reader and the compiler.

## Annotated Code Walkthrough

Consider how these rules behave inside a self-contained module with explicit state, a standing constraint, and a reversible branch:

```vyl
state Balance(t) : Int = 1000
state Retries(t) : Int = 0

constraint SafeLedger {
  forall t: Balance(t) >= 0 && Retries(t) <= 3
}

branch apply_step(delta: Int) {
  commit ~> {
    Balance(t + 1) = Balance(t) + delta
    Retries(t + 1) = Retries(t)
  }
  retry ~> {
    Balance(t + 1) = Balance(t)
    Retries(t + 1) = Retries(t) + 1
  }
}

test "preserves safety across commit and retry" {
  apply_step(-250)
  assert Balance(t) >= 0
}
```

1. **Origin frame (`t = 0`)**: `Balance(0)` starts at `1000` and `Retries(0)` starts at `0`.
2. **Atomic transition (`t -> t + 1`)**: Every right-hand expression inside `commit ~>` or `retry ~>` reads from frame `t`, so updates never observe half-written state.
3. **Solver check**: Both candidate timelines are checked against `SafeLedger`; any step pushing `Balance` below `0` or `Retries` above `3` is pruned immediately with an exact counterexample.

## Edge Cases & Common Pitfalls

- **Reading `t + 1` on the right-hand side**: Expressions on the right of `=` inside a transition arm can only read `t` or `t - 1`. Attempting to read `t + 1` triggers a compile-time causality error.
- **Shadowing across ticks**: Treat `Name(t)` as an immutable snapshot at tick `t`. When you need an intermediate calculation inside a transition, bind it cleanly with a pure `fn` helper or a local `let`.
- **Unbounded fan-out**: When chaining several multi-arm `branch` calls in sequence, keep your branching factor intentional or cap exploration bounds in `veyl.toml` so solver checks remain sub-second.
- **Implicit conversions**: Veyll never silently widens `Int` to `Float` or coerces `Bool` to `Int`. Annotate types explicitly to keep solver constraints exact.

## Cross-Platform & Determinism Notes

Because `veyl-hir`, `veyl-solver`, and `veyl-runtime` forbid randomized hash seeds and unordered iteration, every diagnostic span, branch ID (`#01`, `#02`), and BLAKE3 state hash is bit-for-bit identical across Linux, macOS, and Windows.

## Related Reference Chapters

- **Foundations**: Review *Time as a Dimension* and *Your First Safe Ledger* for the core tick model.
- **Constraints & Proofs**: See *Standing Rules (constraint)* and *Reading Counterexamples* for pruning diagnostics.
- **CLI & Tooling**: Run `veyl check --timeline=all` or open the timeline in `veyl-trace` to inspect every branch visually.
