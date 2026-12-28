export const MANUAL_INDEX = [
  {
    "id": "doc-page-001-welcome-to-veyll",
    "num": "001",
    "file": "001-welcome-to-veyll.md",
    "group": "Foundations",
    "title": "Welcome to Veyll",
    "excerpt": "Welcome to Veyll Most programming languages treat time as an afterthought. A variable holds one value right now, and when the next line of code runs, the previous value is overwritten. If a calculation breaks three steps later—an account balance dips below zer"
  },
  {
    "id": "doc-page-002-mental-model-time",
    "num": "002",
    "file": "002-mental-model-time.md",
    "group": "Foundations",
    "title": "Time as a Dimension",
    "excerpt": "Time as a Dimension To understand Veyll quickly, compare how a conventional program and a Veyll program handle a simple bank withdrawal. In a conventional language, you write balance -= amount and wrap it in an if balance < 0 check. That works for one function"
  },
  {
    "id": "doc-page-003-installing-the-toolchain",
    "num": "003",
    "file": "003-installing-the-toolchain.md",
    "group": "Foundations",
    "title": "Installing the Toolchain",
    "excerpt": "Installing the Toolchain Veyll ships as a cohesive, zero-dependency toolchain. One installation gives you four complementary binaries: Binary Role --- --- veyl Primary CLI for scaffolding, checking, running, tracing, and testing veylc Compiler backend for IR e"
  },
  {
    "id": "doc-page-004-project-layout",
    "num": "004",
    "file": "004-project-layout.md",
    "group": "Foundations",
    "title": "Project Layout",
    "excerpt": "Project Layout A Veyll project is intentionally minimal. Running veyl new my-ledger creates a self-contained directory with clear boundaries between source code, package metadata, lockfiles, and recorded traces. Directory Anatomy Path Purpose Commit to Git? --"
  },
  {
    "id": "doc-page-005-first-safe-ledger",
    "num": "005",
    "file": "005-first-safe-ledger.md",
    "group": "Foundations",
    "title": "Your First Safe Ledger",
    "excerpt": "Your First Safe Ledger The quickest way to feel how Veyll works is to write a small ledger that prevents overdraws. We will start with a balance of 1000 , add a rule that forbids negative balances, and test two withdrawals. Step 1: Write src/main.vyl Open src/"
  },
  {
    "id": "doc-page-006-migrating-from-imperative",
    "num": "006",
    "file": "006-migrating-from-imperative.md",
    "group": "Foundations",
    "title": "Migrating from Imperative Code",
    "excerpt": "Migrating from Imperative Code Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes"
  },
  {
    "id": "doc-page-007-glossary-of-terms",
    "num": "007",
    "file": "007-glossary-of-terms.md",
    "group": "Foundations",
    "title": "Glossary of Terms",
    "excerpt": "Glossary of Terms Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that br"
  },
  {
    "id": "doc-page-008-lexical-rules",
    "num": "008",
    "file": "008-lexical-rules.md",
    "group": "Language Syntax & Types",
    "title": "Lexical Rules & Comments",
    "excerpt": "Lexical Rules & Comments Every .vyl source file is a UTF-8 text stream. The lexer ( veyl-syntax ) turns that stream into a deterministic sequence of tokens, recording exact line:col spans so diagnostics point directly to the offending token. Encoding & Line En"
  },
  {
    "id": "doc-page-009-identifiers-and-keywords",
    "num": "009",
    "file": "009-identifiers-and-keywords.md",
    "group": "Language Syntax & Types",
    "title": "Identifiers & Keywords",
    "excerpt": "Identifiers & Keywords Names in Veyll are clean, predictable, and case-sensitive. The lexer distinguishes between user-defined identifiers and the reserved keywords that structure temporal declarations, types, and control flow. Identifier Rules An identifier m"
  },
  {
    "id": "doc-page-010-scalar-types",
    "num": "010",
    "file": "010-scalar-types.md",
    "group": "Language Syntax & Types",
    "title": "Scalar Types",
    "excerpt": "Scalar Types Veyll keeps its core type system small so the compiler and SMT solver can reason about every value without ambiguity. Every state , function parameter, struct field, and return type must be explicitly annotated—there is no hidden implicit coercion"
  },
  {
    "id": "doc-page-011-operators-and-precedence",
    "num": "011",
    "file": "011-operators-and-precedence.md",
    "group": "Language Syntax & Types",
    "title": "Operators & Precedence",
    "excerpt": "Operators & Precedence Veyll expressions use familiar C/Rust-style operators with predictable mathematical precedence and left-to-right associativity for binary operations. Complete Precedence Table Level Operators Associativity Description --- --- --- --- 1 ("
  },
  {
    "id": "doc-page-012-structs-and-enums",
    "num": "012",
    "file": "012-structs-and-enums.md",
    "group": "Language Syntax & Types",
    "title": "Structs & Enums",
    "excerpt": "Structs & Enums Real programs rarely consist of bare integers. Veyll provides struct for named product types and enum for tagged sum types, giving you expressive domain modeling that remains completely deterministic. Defining struct Types A struct groups named"
  },
  {
    "id": "doc-page-013-pattern-matching-and-control-flow",
    "num": "013",
    "file": "013-pattern-matching-and-control-flow.md",
    "group": "Language Syntax & Types",
    "title": "Pattern Matching & Control Flow",
    "excerpt": "Pattern Matching & Control Flow Control flow in Veyll is designed for clarity and static termination. Inside fn helpers and fn main() , you have exhaustive match expressions, if / else statements, and bounded for loops. Exhaustive match match inspects an enum "
  },
  {
    "id": "doc-page-014-numeric-precision-and-overflow",
    "num": "014",
    "file": "014-numeric-precision-and-overflow.md",
    "group": "Language Syntax & Types",
    "title": "Numeric Precision & Overflow",
    "excerpt": "Numeric Precision & Overflow Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes o"
  },
  {
    "id": "doc-page-015-tuples-and-optionals",
    "num": "015",
    "file": "015-tuples-and-optionals.md",
    "group": "Language Syntax & Types",
    "title": "Tuples & Optional Values",
    "excerpt": "Tuples & Optional Values Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-016-type-aliases-and-inference",
    "num": "016",
    "file": "016-type-aliases-and-inference.md",
    "group": "Language Syntax & Types",
    "title": "Type Aliases & Inference",
    "excerpt": "Type Aliases & Inference Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-017-string-literals-and-escapes",
    "num": "017",
    "file": "017-string-literals-and-escapes.md",
    "group": "Language Syntax & Types",
    "title": "String Literals & Escapes",
    "excerpt": "String Literals & Escapes Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only"
  },
  {
    "id": "doc-page-018-comments-and-docstrings",
    "num": "018",
    "file": "018-comments-and-docstrings.md",
    "group": "Language Syntax & Types",
    "title": "Comments & Docstrings",
    "excerpt": "Comments & Docstrings Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-019-declaring-state",
    "num": "019",
    "file": "019-declaring-state.md",
    "group": "Temporal State",
    "title": "Declaring state Name(t)",
    "excerpt": "Declaring state Name(t) In Veyll, a state declaration defines a time-indexed sequence rather than a mutable variable. Every state has a name, a tick parameter (t) , an explicit type, and an initial value for tick t = 0 . What Happens at t = 0 Before fn main() "
  },
  {
    "id": "doc-page-020-reading-t-and-t-minus-1",
    "num": "020",
    "file": "020-reading-t-and-t-minus-1.md",
    "group": "Temporal State",
    "title": "Reading t and t - 1",
    "excerpt": "Reading t and t - 1 Because every state in Veyll is a timeline of immutable frames, reading past values is both safe and zero-cost. You do not need extra \"previousValue\" variables—the language gives you direct access to t and t - 1 . Reading Name(t) Inside Tra"
  },
  {
    "id": "doc-page-021-writing-t-plus-1",
    "num": "021",
    "file": "021-writing-t-plus-1.md",
    "group": "Temporal State",
    "title": "Writing t + 1 Transitions",
    "excerpt": "Writing t + 1 Transitions Time advances in Veyll exclusively through ~ transitions inside branch and transition blocks. Each assignment writes to State(t + 1) using expressions computed from frame t and the arm's arguments. Anatomy of a Transition Assignment E"
  },
  {
    "id": "doc-page-022-pure-functions",
    "num": "022",
    "file": "022-pure-functions.md",
    "group": "Temporal State",
    "title": "Pure Functions (fn)",
    "excerpt": "Pure Functions ( fn ) Pure functions let you organize business logic—fees, clamps, interest formulas, or enum dispatch—without tangling them into state transitions. Syntax & Purity Guarantees A function declares typed parameters and an explicit return type aft"
  },
  {
    "id": "doc-page-023-multi-state-updates",
    "num": "023",
    "file": "023-multi-state-updates.md",
    "group": "Temporal State",
    "title": "Multi-State Atomic Updates",
    "excerpt": "Multi-State Atomic Updates In real systems, a single logical step often touches more than one piece of state at the same time—for example, moving funds from AccountA to AccountB , or incrementing a Term while resetting Votes . If those updates happened in sepa"
  },
  {
    "id": "doc-page-024-visibility-and-exports",
    "num": "024",
    "file": "024-visibility-and-exports.md",
    "group": "Temporal State",
    "title": "Visibility & Module Exports",
    "excerpt": "Visibility & Module Exports Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes on"
  },
  {
    "id": "doc-page-025-local-let-bindings",
    "num": "025",
    "file": "025-local-let-bindings.md",
    "group": "Temporal State",
    "title": "Local Let Bindings",
    "excerpt": "Local Let Bindings Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that b"
  },
  {
    "id": "doc-page-026-bounded-for-loops",
    "num": "026",
    "file": "026-bounded-for-loops.md",
    "group": "Temporal State",
    "title": "Bounded For Loops",
    "excerpt": "Bounded For Loops Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that br"
  },
  {
    "id": "doc-page-027-lookback-windows",
    "num": "027",
    "file": "027-lookback-windows.md",
    "group": "Temporal State",
    "title": "Multi-Tick Lookback Windows",
    "excerpt": "Multi-Tick Lookback Windows Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes on"
  },
  {
    "id": "doc-page-028-conditional-state-updates",
    "num": "028",
    "file": "028-conditional-state-updates.md",
    "group": "Temporal State",
    "title": "Conditional State Updates",
    "excerpt": "Conditional State Updates Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only"
  },
  {
    "id": "doc-page-029-standing-constraints",
    "num": "029",
    "file": "029-standing-constraints.md",
    "group": "Constraints & Proofs",
    "title": "Standing Rules (constraint)",
    "excerpt": "Standing Rules ( constraint ) A constraint is a standing rule that slices across every tick of your program. Instead of writing defensive if checks in every function and hoping you did not miss a corner case, you declare what must remain true—and veyl-solver a"
  },
  {
    "id": "doc-page-030-cross-module-invariants",
    "num": "030",
    "file": "030-cross-module-invariants.md",
    "group": "Constraints & Proofs",
    "title": "Cross-Module Invariants",
    "excerpt": "Cross-Module Invariants ( invariant ) While constraint enforces rules inside a single module, invariant declares a public contract that travels with your module when other projects import it through Veyll Loom. Why Separate constraint and invariant ? When you "
  },
  {
    "id": "doc-page-031-bounded-quantifiers",
    "num": "031",
    "file": "031-bounded-quantifiers.md",
    "group": "Constraints & Proofs",
    "title": "Bounded Quantifiers",
    "excerpt": "Bounded Quantifiers ( forall t in a..b ) By default, forall t: checks a rule across every tick of the execution. When a rule only applies during a specific phase—such as a warmup window, a 10-tick escrow hold, or a settlement period—you can scope it with a bou"
  },
  {
    "id": "doc-page-032-existential-goals",
    "num": "032",
    "file": "032-existential-goals.md",
    "group": "Constraints & Proofs",
    "title": "Existential Goals (exists t)",
    "excerpt": "Existential Goals ( exists t ) Universal rules ( forall t: ) express safety : \"nothing bad ever happens.\" Existential rules ( exists t: ) express liveness : \"something good eventually happens.\" Use exists t: when a valid timeline must reach a target milestone "
  },
  {
    "id": "doc-page-033-pruning-and-convergence",
    "num": "033",
    "file": "033-pruning-and-convergence.md",
    "group": "Constraints & Proofs",
    "title": "Pruning & Convergence",
    "excerpt": "Pruning & Convergence When you run veyl check or veyl trace , you will see three crisp visual markers in the output: ● VERIFIED , ✕ PRUNED , and ▲ CONVERGED . Understanding how the solver produces these three states is the key to reading any Veyll trace at a g"
  },
  {
    "id": "doc-page-034-combining-constraints",
    "num": "034",
    "file": "034-combining-constraints.md",
    "group": "Constraints & Proofs",
    "title": "Combining Constraints",
    "excerpt": "Combining Constraints Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-035-diagnostic-error-codes",
    "num": "035",
    "file": "035-diagnostic-error-codes.md",
    "group": "Constraints & Proofs",
    "title": "Diagnostic Error Codes",
    "excerpt": "Diagnostic Error Codes Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only th"
  },
  {
    "id": "doc-page-036-counterexample-traces",
    "num": "036",
    "file": "036-counterexample-traces.md",
    "group": "Constraints & Proofs",
    "title": "Reading Counterexamples",
    "excerpt": "Reading Counterexamples Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-037-proof-receipts-format",
    "num": "037",
    "file": "037-proof-receipts-format.md",
    "group": "Constraints & Proofs",
    "title": "Proof Receipts Format",
    "excerpt": "Proof Receipts Format Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-038-tuning-solver-bounds",
    "num": "038",
    "file": "038-tuning-solver-bounds.md",
    "group": "Constraints & Proofs",
    "title": "Tuning Solver Bounds",
    "excerpt": "Tuning Solver Bounds Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that"
  },
  {
    "id": "doc-page-039-forking-with-branch",
    "num": "039",
    "file": "039-forking-with-branch.md",
    "group": "Branching & Replay",
    "title": "Forking with branch",
    "excerpt": "Forking with branch A branch block declares two or more candidate transitions that fork execution at tick t . Instead of guessing which path a concurrent or distributed system might take, you list the possible outcomes explicitly—for example, commit vs revert "
  },
  {
    "id": "doc-page-040-reversible-transitions",
    "num": "040",
    "file": "040-reversible-transitions.md",
    "group": "Branching & Replay",
    "title": "Reversible ~> Steps",
    "excerpt": "Reversible ~ Steps In most languages, an assignment like balance -= 400 destroys the previous value. Once it executes, the only way to see the earlier state is to restart the program or read through manual log lines. Veyll's ~ operator is designed for reversib"
  },
  {
    "id": "doc-page-041-controlling-fanout",
    "num": "041",
    "file": "041-controlling-fanout.md",
    "group": "Branching & Replay",
    "title": "Controlling Branch Fan-Out",
    "excerpt": "Controlling Branch Fan-Out Each branch call multiplies the number of candidate trajectories by the number of arms in that branch. Two 2-arm branches create 4 timelines; ten 2-arm branches create 1,024 ; twenty create over a million. Keeping your temporal model"
  },
  {
    "id": "doc-page-042-deterministic-replay",
    "num": "042",
    "file": "042-deterministic-replay.md",
    "group": "Branching & Replay",
    "title": "Deterministic Replay",
    "excerpt": "Deterministic Replay Once veyl check verifies a timeline, it seals the trajectory with a 256-bit BLAKE3 state hash—printed in compact form like 0xedc5..27e0 alongside the full 64-character hex digest. Portable .vyltrace Bundles A .vyltrace file captures: - The"
  },
  {
    "id": "doc-page-043-pruning-vs-runtime-panics",
    "num": "043",
    "file": "043-pruning-vs-runtime-panics.md",
    "group": "Branching & Replay",
    "title": "Pruning vs. Runtime Errors",
    "excerpt": "Pruning vs. Runtime Errors Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes onl"
  },
  {
    "id": "doc-page-044-diamond-convergence-patterns",
    "num": "044",
    "file": "044-diamond-convergence-patterns.md",
    "group": "Branching & Replay",
    "title": "Diamond Convergence Patterns",
    "excerpt": "Diamond Convergence Patterns Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes o"
  },
  {
    "id": "doc-page-045-trajectory-ids-and-hashes",
    "num": "045",
    "file": "045-trajectory-ids-and-hashes.md",
    "group": "Branching & Replay",
    "title": "Trajectory IDs & Hashes",
    "excerpt": "Trajectory IDs & Hashes Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-046-snapshot-seeding",
    "num": "046",
    "file": "046-snapshot-seeding.md",
    "group": "Branching & Replay",
    "title": "Snapshot Seeding",
    "excerpt": "Snapshot Seeding Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that bra"
  },
  {
    "id": "doc-page-047-replay-verification-protocol",
    "num": "047",
    "file": "047-replay-verification-protocol.md",
    "group": "Branching & Replay",
    "title": "Replay Verification Protocol",
    "excerpt": "Replay Verification Protocol Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes o"
  },
  {
    "id": "doc-page-048-built-in-tests",
    "num": "048",
    "file": "048-built-in-tests.md",
    "group": "Testing & Verification",
    "title": "Built-In test & assert",
    "excerpt": "Built-In test & assert Blocks Veyll treats testing as a first-class language feature. You can place test blocks directly inside any .vyl file or in dedicated .vyltest files and run them with veyl test . Writing a test Block Inside a test block, you call branch"
  },
  {
    "id": "doc-page-049-asserting-valid-paths",
    "num": "049",
    "file": "049-asserting-valid-paths.md",
    "group": "Testing & Verification",
    "title": "Asserting Valid Paths",
    "excerpt": "Asserting Valid Paths Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-050-asserting-pruned-paths",
    "num": "050",
    "file": "050-asserting-pruned-paths.md",
    "group": "Testing & Verification",
    "title": "Asserting Pruned Paths",
    "excerpt": "Asserting Pruned Paths Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only th"
  },
  {
    "id": "doc-page-051-property-style-sweeps",
    "num": "051",
    "file": "051-property-style-sweeps.md",
    "group": "Testing & Verification",
    "title": "Property-Style Sweeps",
    "excerpt": "Property-Style Sweeps Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-052-golden-hash-testing",
    "num": "052",
    "file": "052-golden-hash-testing.md",
    "group": "Testing & Verification",
    "title": "Golden Hash Testing",
    "excerpt": "Golden Hash Testing Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that "
  },
  {
    "id": "doc-page-053-ci-test-integration",
    "num": "053",
    "file": "053-ci-test-integration.md",
    "group": "Testing & Verification",
    "title": "CI Test Integration",
    "excerpt": "CI Test Integration Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that "
  },
  {
    "id": "doc-page-054-pattern-double-entry-ledger",
    "num": "054",
    "file": "054-pattern-double-entry-ledger.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Double-Entry Ledger",
    "excerpt": "Pattern: Double-Entry Ledger Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes o"
  },
  {
    "id": "doc-page-055-pattern-escrow-workflow",
    "num": "055",
    "file": "055-pattern-escrow-workflow.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Escrow Workflow",
    "excerpt": "Pattern: Escrow Workflow Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-056-pattern-rate-limiter",
    "num": "056",
    "file": "056-pattern-rate-limiter.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Token-Bucket Rate Limiter",
    "excerpt": "Pattern: Token-Bucket Rate Limiter Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver pr"
  },
  {
    "id": "doc-page-057-pattern-quorum-consensus",
    "num": "057",
    "file": "057-pattern-quorum-consensus.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Quorum Consensus",
    "excerpt": "Pattern: Quorum Consensus Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only"
  },
  {
    "id": "doc-page-058-pattern-state-machines",
    "num": "058",
    "file": "058-pattern-state-machines.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Finite State Machines",
    "excerpt": "Pattern: Finite State Machines Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes"
  },
  {
    "id": "doc-page-059-pattern-order-matching",
    "num": "059",
    "file": "059-pattern-order-matching.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Order Matching",
    "excerpt": "Pattern: Order Matching Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-060-pattern-retry-backoff",
    "num": "060",
    "file": "060-pattern-retry-backoff.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Retry & Backoff",
    "excerpt": "Pattern: Retry & Backoff Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-061-pattern-discrete-physics",
    "num": "061",
    "file": "061-pattern-discrete-physics.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Discrete Physics",
    "excerpt": "Pattern: Discrete Physics Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only"
  },
  {
    "id": "doc-page-062-pattern-access-control",
    "num": "062",
    "file": "062-pattern-access-control.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Access Control",
    "excerpt": "Pattern: Access Control Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-063-cli-new-and-check",
    "num": "063",
    "file": "063-cli-new-and-check.md",
    "group": "CLI & Compiler",
    "title": "veyl new & veyl check",
    "excerpt": "veyl new & veyl check veyl new and veyl check are the two commands you will reach for at the start of every project and before every commit. veyl new <project Scaffolds a minimal, ready-to-run Veyll workspace containing veyl.toml and src/main.vyl . veyl check "
  },
  {
    "id": "doc-page-064-cli-run-and-trace",
    "num": "064",
    "file": "064-cli-run-and-trace.md",
    "group": "CLI & Compiler",
    "title": "veyl run & veyl trace",
    "excerpt": "veyl run & veyl trace Once veyl check confirms your constraints hold, veyl run executes the verified timelines and veyl trace visualizes every step in your terminal. veyl run <file.vyl Executes all valid timelines deterministically and prints each surviving tr"
  },
  {
    "id": "doc-page-065-cli-test-fmt-doctor",
    "num": "065",
    "file": "065-cli-test-fmt-doctor.md",
    "group": "CLI & Compiler",
    "title": "veyl test, fmt & doctor",
    "excerpt": "veyl test , fmt & doctor Beyond checking and running, veyl includes built-in commands for running unit tests, formatting source files, and diagnosing your local environment. veyl test <path Executes all test { ... } blocks in a .vyl file, a .vyltest file, or a"
  },
  {
    "id": "doc-page-066-veylc-compiler-targets",
    "num": "066",
    "file": "066-veylc-compiler-targets.md",
    "group": "CLI & Compiler",
    "title": "veylc Targets & IR",
    "excerpt": "veylc Compiler Targets & IR While veyl is the everyday developer CLI, veylc is the underlying compiler binary. You can invoke veylc directly to inspect intermediate representations (HIR/MIR), export SMT-LIB2 proofs, or compile to bytecode, WebAssembly, and nat"
  },
  {
    "id": "doc-page-067-exit-codes-and-ci",
    "num": "067",
    "file": "067-exit-codes-and-ci.md",
    "group": "CLI & Compiler",
    "title": "Exit Codes & CI",
    "excerpt": "Exit Codes & CI Integration Every command in veyl and veylc follows strict, predictable exit codes so automated pipelines can gate merges on constraint verification, formatting, and unit tests. Standard Exit Codes Code Meaning Typical Cause --- --- --- 0 Succe"
  },
  {
    "id": "doc-page-068-cli-check-deep-dive",
    "num": "068",
    "file": "068-cli-check-deep-dive.md",
    "group": "CLI & Compiler",
    "title": "veyl check Deep Dive",
    "excerpt": "veyl check Deep Dive Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that"
  },
  {
    "id": "doc-page-069-cli-run-deep-dive",
    "num": "069",
    "file": "069-cli-run-deep-dive.md",
    "group": "CLI & Compiler",
    "title": "veyl run Deep Dive",
    "excerpt": "veyl run Deep Dive Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that b"
  },
  {
    "id": "doc-page-070-cli-fmt-and-style",
    "num": "070",
    "file": "070-cli-fmt-and-style.md",
    "group": "CLI & Compiler",
    "title": "veyl fmt & Code Style",
    "excerpt": "veyl fmt & Code Style Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-071-cli-doctor-diagnostics",
    "num": "071",
    "file": "071-cli-doctor-diagnostics.md",
    "group": "CLI & Compiler",
    "title": "veyl doctor Diagnostics",
    "excerpt": "veyl doctor Diagnostics Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-072-veylc-hir-and-mir",
    "num": "072",
    "file": "072-veylc-hir-and-mir.md",
    "group": "CLI & Compiler",
    "title": "veylc HIR & MIR Inspection",
    "excerpt": "veylc HIR & MIR Inspection Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes onl"
  },
  {
    "id": "doc-page-073-veylc-smt2-backend",
    "num": "073",
    "file": "073-veylc-smt2-backend.md",
    "group": "CLI & Compiler",
    "title": "veylc SMT-LIB2 Backend",
    "excerpt": "veylc SMT-LIB2 Backend Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only th"
  },
  {
    "id": "doc-page-074-loom-three-classes",
    "num": "074",
    "file": "074-loom-three-classes.md",
    "group": "Veyll Loom",
    "title": "Loom: Knot, Strand & Weave",
    "excerpt": "Veyll Loom: Three Package Types Veyll Loom is the content-addressed package registry for .vyl modules. Rather than mixing tiny helper rules and full domain libraries into one flat bucket, Loom organizes every package into exactly three classes : Class Role Exa"
  },
  {
    "id": "doc-page-075-loom-manifests-and-lock",
    "num": "075",
    "file": "075-loom-manifests-and-lock.md",
    "group": "Veyll Loom",
    "title": "veyl.toml & veyl.lock",
    "excerpt": "Authoring veyl.toml & veyl.lock Every Loom package is configured by veyl.toml and pinned by veyl.lock . veyl.toml Schema veyl.lock Pinning loom-resolver resolves SemVer ranges alongside [constraints] compatibility and writes veyl.lock : Command Action --- --- "
  },
  {
    "id": "doc-page-076-loom-publishing-and-tlog",
    "num": "076",
    "file": "076-loom-publishing-and-tlog.md",
    "group": "Veyll Loom",
    "title": "Publishing & loom-tlog",
    "excerpt": "Publishing & loom-tlog Before a package reaches the Loom registry, it is packed into a canonical .vylpkg ( tar.zst ) archive, signed, and appended to the public BLAKE3 Merkle transparency log ( loom-tlog ). Packing & Publishing loom pack normalizes timestamps "
  },
  {
    "id": "doc-page-077-loom-init-and-add",
    "num": "077",
    "file": "077-loom-init-and-add.md",
    "group": "Veyll Loom",
    "title": "loom init & loom add",
    "excerpt": "loom init & loom add Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that"
  },
  {
    "id": "doc-page-078-loom-pack-and-publish",
    "num": "078",
    "file": "078-loom-pack-and-publish.md",
    "group": "Veyll Loom",
    "title": "loom pack & loom publish",
    "excerpt": "loom pack & loom publish Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-079-loom-why-compat-audit",
    "num": "079",
    "file": "079-loom-why-compat-audit.md",
    "group": "Veyll Loom",
    "title": "loom why, compat & audit",
    "excerpt": "loom why, compat & audit Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only "
  },
  {
    "id": "doc-page-080-loom-lockfile-resolution",
    "num": "080",
    "file": "080-loom-lockfile-resolution.md",
    "group": "Veyll Loom",
    "title": "veyl.lock Resolution Rules",
    "excerpt": "veyl.lock Resolution Rules Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes onl"
  },
  {
    "id": "doc-page-081-loom-offline-mirrors",
    "num": "081",
    "file": "081-loom-offline-mirrors.md",
    "group": "Veyll Loom",
    "title": "Offline & Private Mirrors",
    "excerpt": "Offline & Private Mirrors Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only"
  },
  {
    "id": "doc-page-082-trace-query-language",
    "num": "082",
    "file": "082-trace-query-language.md",
    "group": "Veyll Trace",
    "title": "Veyll Trace Queries",
    "excerpt": "Veyll Trace Query Language When a temporal run spans dozens of ticks and multiple candidate branches, you need a fast way to slice the exact frames you care about. veyl-trace query provides a concise, composable query language over .vyltrace bundles. Core Quer"
  },
  {
    "id": "doc-page-083-trace-watches-diffs-ci",
    "num": "083",
    "file": "083-trace-watches-diffs-ci.md",
    "group": "Veyll Trace",
    "title": "Watches, Diffs & Exporters",
    "excerpt": "Watches, Diffs & Exporters Beyond ad-hoc queries, veyl-trace provides live watch expressions, multi-timeline diffing, CI report exporters, and an offline browser inspector. Watch Expressions ( trace-tui ) Inside the terminal UI ( trace-tui ) or VS Code debugge"
  },
  {
    "id": "doc-page-084-trace-binary-format",
    "num": "084",
    "file": "084-trace-binary-format.md",
    "group": "Veyll Trace",
    "title": ".vyltrace Binary Format",
    "excerpt": ".vyltrace Binary Format Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-085-trace-delta-watches",
    "num": "085",
    "file": "085-trace-delta-watches.md",
    "group": "Veyll Trace",
    "title": "Watch Expressions & delta(Path)",
    "excerpt": "Watch Expressions & delta(Path) Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prune"
  },
  {
    "id": "doc-page-086-trace-multi-timeline-diff",
    "num": "086",
    "file": "086-trace-multi-timeline-diff.md",
    "group": "Veyll Trace",
    "title": "Multi-Timeline Diffing",
    "excerpt": "Multi-Timeline Diffing Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only th"
  },
  {
    "id": "doc-page-087-trace-tui-and-web",
    "num": "087",
    "file": "087-trace-tui-and-web.md",
    "group": "Veyll Trace",
    "title": "trace-tui & Offline trace-web",
    "excerpt": "trace-tui & Offline trace-web Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes "
  },
  {
    "id": "doc-page-088-trace-sarif-and-junit",
    "num": "088",
    "file": "088-trace-sarif-and-junit.md",
    "group": "Veyll Trace",
    "title": "SARIF & JUnit CI Exporters",
    "excerpt": "SARIF & JUnit CI Exporters Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes onl"
  },
  {
    "id": "doc-page-089-vscode-extension",
    "num": "089",
    "file": "089-vscode-extension.md",
    "group": "VS Code & Tooling",
    "title": "Veyll for VS Code",
    "excerpt": "Veyll for VS Code ( veyll-lang.veyll ) The official veyll-lang.veyll extension connects your editor directly to veyl lsp and the DAP reverse-stepping debugger. Installation - Open VSX Registry : open-vsx.org/extension/veyll-lang/veyll - Direct .vsix Download ("
  },
  {
    "id": "doc-page-090-vscode-lsp-and-hover",
    "num": "090",
    "file": "090-vscode-lsp-and-hover.md",
    "group": "VS Code & Tooling",
    "title": "LSP Diagnostics & Hover",
    "excerpt": "LSP Diagnostics & Hover Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only t"
  },
  {
    "id": "doc-page-091-vscode-dap-reverse-step",
    "num": "091",
    "file": "091-vscode-dap-reverse-step.md",
    "group": "VS Code & Tooling",
    "title": "DAP Reverse-Stepping",
    "excerpt": "DAP Reverse-Stepping Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only that"
  },
  {
    "id": "doc-page-092-vscode-webview-panels",
    "num": "092",
    "file": "092-vscode-webview-panels.md",
    "group": "VS Code & Tooling",
    "title": "TimelineDag & ProofInspector Panels",
    "excerpt": "TimelineDag & ProofInspector Panels Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver p"
  },
  {
    "id": "doc-page-093-vscode-settings-and-icons",
    "num": "093",
    "file": "093-vscode-settings-and-icons.md",
    "group": "VS Code & Tooling",
    "title": "Workspace Settings & 12 File Icons",
    "excerpt": "Workspace Settings & 12 File Icons Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver pr"
  },
  {
    "id": "doc-page-094-formal-ebnf-grammar",
    "num": "094",
    "file": "094-formal-ebnf-grammar.md",
    "group": "Formal Spec",
    "title": "Formal EBNF Grammar",
    "excerpt": "Formal EBNF Grammar The Veyll surface syntax is designed to be LL(k) unambiguous, free of context-sensitive lexer hacks, and fast to parse in a single deterministic pass ( veyl-syntax ). This page specifies the complete normative grammar for Veyll 1.0.x. Top-L"
  },
  {
    "id": "doc-page-095-temporal-type-judgements",
    "num": "095",
    "file": "095-temporal-type-judgements.md",
    "group": "Formal Spec",
    "title": "Temporal Type Judgements",
    "excerpt": "Temporal Type Judgements Veyll's type checker ( veyl-hir ) verifies not only what type a value has ( Int , Float , Bool , String , Struct , Enum ), but also when that value is valid to read or write. Every expression carries a temporal index judgement : Here, "
  },
  {
    "id": "doc-page-096-bit-identical-determinism",
    "num": "096",
    "file": "096-bit-identical-determinism.md",
    "group": "Formal Spec",
    "title": "Bit-Identical Determinism",
    "excerpt": "Bit-Identical Determinism A core promise of Veyll is cross-platform bit-identical determinism : if two engineers run veyl check , veyl run , or veylc build on the same .vyl source and veyl.lock —one on x86 64 Linux, another on Apple Silicon macOS, and a third "
  },
  {
    "id": "doc-page-097-canonical-packages-and-sigs",
    "num": "097",
    "file": "097-canonical-packages-and-sigs.md",
    "group": "Formal Spec",
    "title": "Canonical .vylpkg & Signatures",
    "excerpt": "Canonical .vylpkg & Signatures Supply-chain trust in Veyll Loom rests on a simple principle: if you build the same package from the same source commit, you must get the exact same .vylpkg byte stream —and every published archive must carry verifiable cryptogra"
  },
  {
    "id": "doc-page-098-roadmap-and-stability",
    "num": "098",
    "file": "098-roadmap-and-stability.md",
    "group": "Formal Spec",
    "title": "Roadmap & Stability",
    "excerpt": "Roadmap & Long-Term Stability Veyll 1.0 marks the transition from experimental temporal research into a stable, production-ready toolchain. This page outlines the milestones that shaped 1.0 and the compatibility guarantees you can rely on going forward. Releas"
  },
  {
    "id": "doc-page-099-formal-operational-semantics",
    "num": "099",
    "file": "099-formal-operational-semantics.md",
    "group": "Formal Spec",
    "title": "Operational Semantics",
    "excerpt": "Operational Semantics Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes only tha"
  },
  {
    "id": "doc-page-100-smt-translation-spec",
    "num": "100",
    "file": "100-smt-translation-spec.md",
    "group": "Formal Spec",
    "title": "SMT Translation & Conformance",
    "excerpt": "SMT Translation & Conformance Overview In Veyll, state transitions are explicit, time-indexed at discrete ticks t , and verified against standing constraints before any side effect is committed. When a candidate branch violates a constraint, the solver prunes "
  }
];
