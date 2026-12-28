export const MANUAL_INDEX = [
  {
    "id": "doc-page-01-welcome-to-veyll",
    "num": "001",
    "file": "01-welcome-to-veyll.md",
    "group": "Foundations",
    "title": "Welcome to Veyll",
    "excerpt": "Welcome to Veyll Most programming languages treat time as an afterthought. A variable holds one value right now, and when the next line of code runs, the previous value is overwritten. If a calculation breaks three steps later—an account balance dips below zer"
  },
  {
    "id": "doc-page-02-mental-model-time",
    "num": "002",
    "file": "02-mental-model-time.md",
    "group": "Foundations",
    "title": "Time as a Dimension",
    "excerpt": "Time as a Dimension To understand Veyll quickly, compare how a conventional program and a Veyll program handle a simple bank withdrawal. In a conventional language, you write balance -= amount and wrap it in an if balance < 0 check. That works for one function"
  },
  {
    "id": "doc-page-03-installing-the-toolchain",
    "num": "003",
    "file": "03-installing-the-toolchain.md",
    "group": "Foundations",
    "title": "Installing the Toolchain",
    "excerpt": "Installing the Toolchain Veyll ships as a cohesive, zero-dependency toolchain. One installation gives you four complementary binaries: | Binary | Role | |---|---| | veyl | Primary CLI for scaffolding, checking, running, tracing, and testing | | veylc | Compile"
  },
  {
    "id": "doc-page-04-project-layout",
    "num": "004",
    "file": "04-project-layout.md",
    "group": "Foundations",
    "title": "Project Layout",
    "excerpt": "Project Layout A Veyll project is intentionally minimal. Running veyl new my-ledger creates a self-contained directory with clear boundaries between source code, package metadata, lockfiles, and recorded traces. Directory Anatomy | Path | Purpose | Commit to G"
  },
  {
    "id": "doc-page-05-first-safe-ledger",
    "num": "005",
    "file": "05-first-safe-ledger.md",
    "group": "Foundations",
    "title": "Your First Safe Ledger",
    "excerpt": "Your First Safe Ledger The quickest way to feel how Veyll works is to write a small ledger that prevents overdraws. We will start with a balance of 1000 , add a rule that forbids negative balances, and test two withdrawals. Step 1: Write src/main.vyl Open src/"
  },
  {
    "id": "doc-page-06-lexical-rules",
    "num": "006",
    "file": "06-lexical-rules.md",
    "group": "Language Syntax",
    "title": "Lexical Rules & Comments",
    "excerpt": "Lexical Rules & Comments Every .vyl source file is a UTF-8 text stream. The lexer ( veyl-syntax ) turns that stream into a deterministic sequence of tokens, recording exact line:col spans so diagnostics point directly to the offending token. Encoding & Line En"
  },
  {
    "id": "doc-page-07-identifiers-and-keywords",
    "num": "007",
    "file": "07-identifiers-and-keywords.md",
    "group": "Language Syntax",
    "title": "Identifiers & Keywords",
    "excerpt": "Identifiers & Keywords Names in Veyll are clean, predictable, and case-sensitive. The lexer distinguishes between user-defined identifiers and the reserved keywords that structure temporal declarations, types, and control flow. Identifier Rules An identifier m"
  },
  {
    "id": "doc-page-08-scalar-types",
    "num": "008",
    "file": "08-scalar-types.md",
    "group": "Language Syntax",
    "title": "Scalar Types",
    "excerpt": "Scalar Types Veyll keeps its core type system small so the compiler and SMT solver can reason about every value without ambiguity. Every state , function parameter, struct field, and return type must be explicitly annotated—there is no hidden implicit coercion"
  },
  {
    "id": "doc-page-09-operators-and-precedence",
    "num": "009",
    "file": "09-operators-and-precedence.md",
    "group": "Language Syntax",
    "title": "Operators & Precedence",
    "excerpt": "Operators & Precedence Veyll expressions use familiar C/Rust-style operators with predictable mathematical precedence and left-to-right associativity for binary operations. Complete Precedence Table | Level | Operators | Associativity | Description | |---|---|"
  },
  {
    "id": "doc-page-10-structs-and-enums",
    "num": "010",
    "file": "10-structs-and-enums.md",
    "group": "Language Syntax",
    "title": "Structs & Enums",
    "excerpt": "Structs & Enums Real programs rarely consist of bare integers. Veyll provides struct for named product types and enum for tagged sum types, giving you expressive domain modeling that remains completely deterministic. Defining struct Types A struct groups named"
  },
  {
    "id": "doc-page-100-smt-translation-spec",
    "num": "011",
    "file": "100-smt-translation-spec.md",
    "group": "Formal Spec",
    "title": "SMT Translation & Conformance",
    "excerpt": "SMT Translation & Conformance This reference chapter covers SMT Translation & Conformance within the Formal Spec track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions"
  },
  {
    "id": "doc-page-11-pattern-matching-and-control-flow",
    "num": "012",
    "file": "11-pattern-matching-and-control-flow.md",
    "group": "Language Syntax",
    "title": "Pattern Matching & Control Flow",
    "excerpt": "Pattern Matching & Control Flow Control flow in Veyll is designed for clarity and static termination. Inside fn helpers and fn main() , you have exhaustive match expressions, if / else statements, and bounded for loops. Exhaustive match match inspects an enum "
  },
  {
    "id": "doc-page-12-declaring-state",
    "num": "013",
    "file": "12-declaring-state.md",
    "group": "Temporal State",
    "title": "Declaring state Name(t)",
    "excerpt": "Declaring state Name(t) In Veyll, a state declaration defines a time-indexed sequence rather than a mutable variable. Every state has a name, a tick parameter (t) , an explicit type, and an initial value for tick t = 0 . What Happens at t = 0 Before fn main() "
  },
  {
    "id": "doc-page-13-reading-t-and-t-minus-1",
    "num": "014",
    "file": "13-reading-t-and-t-minus-1.md",
    "group": "Temporal State",
    "title": "Reading t and t - 1",
    "excerpt": "Reading t and t - 1 Because every state in Veyll is a timeline of immutable frames, reading past values is both safe and zero-cost. You do not need extra \"previousValue\" variables—the language gives you direct access to t and t - 1 . Reading Name(t) Inside Tra"
  },
  {
    "id": "doc-page-14-writing-t-plus-1",
    "num": "015",
    "file": "14-writing-t-plus-1.md",
    "group": "Temporal State",
    "title": "Writing t + 1 Transitions",
    "excerpt": "Writing t + 1 Transitions Time advances in Veyll exclusively through ~ transitions inside branch and transition blocks. Each assignment writes to State(t + 1) using expressions computed from frame t and the arm's arguments. Anatomy of a Transition Assignment E"
  },
  {
    "id": "doc-page-15-pure-functions",
    "num": "016",
    "file": "15-pure-functions.md",
    "group": "Temporal State",
    "title": "Pure Functions (fn)",
    "excerpt": "Pure Functions ( fn ) Pure functions let you organize business logic—fees, clamps, interest formulas, or enum dispatch—without tangling them into state transitions. Syntax & Purity Guarantees A function declares typed parameters and an explicit return type aft"
  },
  {
    "id": "doc-page-16-multi-state-updates",
    "num": "017",
    "file": "16-multi-state-updates.md",
    "group": "Temporal State",
    "title": "Multi-State Atomic Updates",
    "excerpt": "Multi-State Atomic Updates In real systems, a single logical step often touches more than one piece of state at the same time—for example, moving funds from AccountA to AccountB , or incrementing a Term while resetting Votes . If those updates happened in sepa"
  },
  {
    "id": "doc-page-17-standing-constraints",
    "num": "018",
    "file": "17-standing-constraints.md",
    "group": "Constraints & Solver",
    "title": "Standing Rules (constraint)",
    "excerpt": "Standing Rules ( constraint ) A constraint is a standing rule that slices across every tick of your program. Instead of writing defensive if checks in every function and hoping you did not miss a corner case, you declare what must remain true—and veyl-solver a"
  },
  {
    "id": "doc-page-18-cross-module-invariants",
    "num": "019",
    "file": "18-cross-module-invariants.md",
    "group": "Constraints & Solver",
    "title": "Cross-Module Invariants",
    "excerpt": "Cross-Module Invariants ( invariant ) While constraint enforces rules inside a single module, invariant declares a public contract that travels with your module when other projects import it through Veyll Loom. Why Separate constraint and invariant ? When you "
  },
  {
    "id": "doc-page-19-bounded-quantifiers",
    "num": "020",
    "file": "19-bounded-quantifiers.md",
    "group": "Constraints & Solver",
    "title": "Bounded Quantifiers",
    "excerpt": "Bounded Quantifiers ( forall t in a..b ) By default, forall t: checks a rule across every tick of the execution. When a rule only applies during a specific phase—such as a warmup window, a 10-tick escrow hold, or a settlement period—you can scope it with a bou"
  },
  {
    "id": "doc-page-20-existential-goals",
    "num": "021",
    "file": "20-existential-goals.md",
    "group": "Constraints & Solver",
    "title": "Existential Goals (exists t)",
    "excerpt": "Existential Goals ( exists t ) Universal rules ( forall t: ) express safety : \"nothing bad ever happens.\" Existential rules ( exists t: ) express liveness : \"something good eventually happens.\" Use exists t: when a valid timeline must reach a target milestone "
  },
  {
    "id": "doc-page-21-pruning-and-convergence",
    "num": "022",
    "file": "21-pruning-and-convergence.md",
    "group": "Constraints & Solver",
    "title": "Pruning & Convergence",
    "excerpt": "Pruning & Convergence When you run veyl check or veyl trace , you will see three crisp visual markers in the output: ● VERIFIED , ✕ PRUNED , and ▲ CONVERGED . Understanding how the solver produces these three states is the key to reading any Veyll trace at a g"
  },
  {
    "id": "doc-page-22-forking-with-branch",
    "num": "023",
    "file": "22-forking-with-branch.md",
    "group": "Branching & Replay",
    "title": "Forking with branch",
    "excerpt": "Forking with branch A branch block declares two or more candidate transitions that fork execution at tick t . Instead of guessing which path a concurrent or distributed system might take, you list the possible outcomes explicitly—for example, commit vs revert "
  },
  {
    "id": "doc-page-23-reversible-transitions",
    "num": "024",
    "file": "23-reversible-transitions.md",
    "group": "Branching & Replay",
    "title": "Reversible ~> Steps",
    "excerpt": "Reversible ~ Steps In most languages, an assignment like balance -= 400 destroys the previous value. Once it executes, the only way to see the earlier state is to restart the program or read through manual log lines. Veyll's ~ operator is designed for reversib"
  },
  {
    "id": "doc-page-24-controlling-fanout",
    "num": "025",
    "file": "24-controlling-fanout.md",
    "group": "Branching & Replay",
    "title": "Controlling Branch Fan-Out",
    "excerpt": "Controlling Branch Fan-Out Each branch call multiplies the number of candidate trajectories by the number of arms in that branch. Two 2-arm branches create 4 timelines; ten 2-arm branches create 1,024 ; twenty create over a million. Keeping your temporal model"
  },
  {
    "id": "doc-page-25-deterministic-replay",
    "num": "026",
    "file": "25-deterministic-replay.md",
    "group": "Branching & Replay",
    "title": "Deterministic Replay",
    "excerpt": "Deterministic Replay Once veyl check verifies a timeline, it seals the trajectory with a 256-bit BLAKE3 state hash—printed in compact form like 0xedc5..27e0 alongside the full 64-character hex digest. Portable .vyltrace Bundles A .vyltrace file captures: - The"
  },
  {
    "id": "doc-page-26-built-in-tests",
    "num": "027",
    "file": "26-built-in-tests.md",
    "group": "Branching & Replay",
    "title": "Built-In test & assert",
    "excerpt": "Built-In test & assert Blocks Veyll treats testing as a first-class language feature. You can place test blocks directly inside any .vyl file or in dedicated .vyltest files and run them with veyl test . Writing a test Block Inside a test block, you call branch"
  },
  {
    "id": "doc-page-27-cli-new-and-check",
    "num": "028",
    "file": "27-cli-new-and-check.md",
    "group": "CLI & Compiler",
    "title": "veyl new & veyl check",
    "excerpt": "veyl new & veyl check veyl new and veyl check are the two commands you will reach for at the start of every project and before every commit. veyl new <project Scaffolds a minimal, ready-to-run Veyll workspace containing veyl.toml and src/main.vyl . veyl check "
  },
  {
    "id": "doc-page-28-cli-run-and-trace",
    "num": "029",
    "file": "28-cli-run-and-trace.md",
    "group": "CLI & Compiler",
    "title": "veyl run & veyl trace",
    "excerpt": "veyl run & veyl trace Once veyl check confirms your constraints hold, veyl run executes the verified timelines and veyl trace visualizes every step in your terminal. veyl run <file.vyl Executes all valid timelines deterministically and prints each surviving tr"
  },
  {
    "id": "doc-page-29-cli-test-fmt-doctor",
    "num": "030",
    "file": "29-cli-test-fmt-doctor.md",
    "group": "CLI & Compiler",
    "title": "veyl test, fmt & doctor",
    "excerpt": "veyl test , fmt & doctor Beyond checking and running, veyl includes built-in commands for running unit tests, formatting source files, and diagnosing your local environment. veyl test <path Executes all test { ... } blocks in a .vyl file, a .vyltest file, or a"
  },
  {
    "id": "doc-page-30-veylc-compiler-targets",
    "num": "031",
    "file": "30-veylc-compiler-targets.md",
    "group": "CLI & Compiler",
    "title": "veylc Targets & IR",
    "excerpt": "veylc Compiler Targets & IR While veyl is the everyday developer CLI, veylc is the underlying compiler binary. You can invoke veylc directly to inspect intermediate representations (HIR/MIR), export SMT-LIB2 proofs, or compile to bytecode, WebAssembly, and nat"
  },
  {
    "id": "doc-page-31-exit-codes-and-ci",
    "num": "032",
    "file": "31-exit-codes-and-ci.md",
    "group": "CLI & Compiler",
    "title": "Exit Codes & CI",
    "excerpt": "Exit Codes & CI Integration Every command in veyl and veylc follows strict, predictable exit codes so automated pipelines can gate merges on constraint verification, formatting, and unit tests. Standard Exit Codes | Code | Meaning | Typical Cause | |---|---|--"
  },
  {
    "id": "doc-page-32-loom-three-classes",
    "num": "033",
    "file": "32-loom-three-classes.md",
    "group": "Loom, Trace & VS Code",
    "title": "Loom: Knot, Strand & Weave",
    "excerpt": "Veyll Loom: Three Package Types Veyll Loom is the content-addressed package registry for .vyl modules. Rather than mixing tiny helper rules and full domain libraries into one flat bucket, Loom organizes every package into exactly three classes : | Class | Role"
  },
  {
    "id": "doc-page-33-loom-manifests-and-lock",
    "num": "034",
    "file": "33-loom-manifests-and-lock.md",
    "group": "Loom, Trace & VS Code",
    "title": "veyl.toml & veyl.lock",
    "excerpt": "Authoring veyl.toml & veyl.lock Every Loom package is configured by veyl.toml and pinned by veyl.lock . veyl.toml Schema veyl.lock Pinning loom-resolver resolves SemVer ranges alongside [constraints] compatibility and writes veyl.lock : | Command | Action | |-"
  },
  {
    "id": "doc-page-34-loom-publishing-and-tlog",
    "num": "035",
    "file": "34-loom-publishing-and-tlog.md",
    "group": "Loom, Trace & VS Code",
    "title": "Publishing & loom-tlog",
    "excerpt": "Publishing & loom-tlog Before a package reaches the Loom registry, it is packed into a canonical .vylpkg ( tar.zst ) archive, signed, and appended to the public BLAKE3 Merkle transparency log ( loom-tlog ). Packing & Publishing loom pack normalizes timestamps "
  },
  {
    "id": "doc-page-35-trace-query-language",
    "num": "036",
    "file": "35-trace-query-language.md",
    "group": "Loom, Trace & VS Code",
    "title": "Veyll Trace Queries",
    "excerpt": "Veyll Trace Query Language When a temporal run spans dozens of ticks and multiple candidate branches, you need a fast way to slice the exact frames you care about. veyl-trace query provides a concise, composable query language over .vyltrace bundles. Core Quer"
  },
  {
    "id": "doc-page-36-trace-watches-diffs-ci",
    "num": "037",
    "file": "36-trace-watches-diffs-ci.md",
    "group": "Loom, Trace & VS Code",
    "title": "Watches, Diffs & Exporters",
    "excerpt": "Watches, Diffs & Exporters Beyond ad-hoc queries, veyl-trace provides live watch expressions, multi-timeline diffing, CI report exporters, and an offline browser inspector. Watch Expressions ( trace-tui ) Inside the terminal UI ( trace-tui ) or VS Code debugge"
  },
  {
    "id": "doc-page-37-vscode-extension",
    "num": "038",
    "file": "37-vscode-extension.md",
    "group": "Loom, Trace & VS Code",
    "title": "Veyll for VS Code",
    "excerpt": "Veyll for VS Code ( veyll-lang.veyll ) The official veyll-lang.veyll extension connects your editor directly to veyl lsp and the DAP reverse-stepping debugger. Installation - Open VSX Registry : [open-vsx.org/extension/veyll-lang/veyll](https://open-vsx.org/ex"
  },
  {
    "id": "doc-page-38-formal-ebnf-grammar",
    "num": "039",
    "file": "38-formal-ebnf-grammar.md",
    "group": "Guarantees & Spec",
    "title": "Formal EBNF Grammar",
    "excerpt": "Formal EBNF Grammar The Veyll surface syntax is designed to be LL(k) unambiguous, free of context-sensitive lexer hacks, and fast to parse in a single deterministic pass ( veyl-syntax ). This page specifies the complete normative grammar for Veyll 1.0.x. Top-L"
  },
  {
    "id": "doc-page-39-temporal-type-judgements",
    "num": "040",
    "file": "39-temporal-type-judgements.md",
    "group": "Guarantees & Spec",
    "title": "Temporal Type Judgements",
    "excerpt": "Temporal Type Judgements Veyll's type checker ( veyl-hir ) verifies not only what type a value has ( Int , Float , Bool , String , Struct , Enum ), but also when that value is valid to read or write. Every expression carries a temporal index judgement : Here, "
  },
  {
    "id": "doc-page-40-bit-identical-determinism",
    "num": "041",
    "file": "40-bit-identical-determinism.md",
    "group": "Guarantees & Spec",
    "title": "Bit-Identical Determinism",
    "excerpt": "Bit-Identical Determinism A core promise of Veyll is cross-platform bit-identical determinism : if two engineers run veyl check , veyl run , or veylc build on the same .vyl source and veyl.lock —one on x86 64 Linux, another on Apple Silicon macOS, and a third "
  },
  {
    "id": "doc-page-41-canonical-packages-and-sigs",
    "num": "042",
    "file": "41-canonical-packages-and-sigs.md",
    "group": "Guarantees & Spec",
    "title": "Canonical .vylpkg & Signatures",
    "excerpt": "Canonical .vylpkg & Signatures Supply-chain trust in Veyll Loom rests on a simple principle: if you build the same package from the same source commit, you must get the exact same .vylpkg byte stream —and every published archive must carry verifiable cryptogra"
  },
  {
    "id": "doc-page-42-roadmap-and-stability",
    "num": "043",
    "file": "42-roadmap-and-stability.md",
    "group": "Guarantees & Spec",
    "title": "Roadmap & Stability",
    "excerpt": "Roadmap & Long-Term Stability Veyll 1.0 marks the transition from experimental temporal research into a stable, production-ready toolchain. This page outlines the milestones that shaped 1.0 and the compatibility guarantees you can rely on going forward. Releas"
  },
  {
    "id": "doc-page-43-migrating-from-imperative",
    "num": "044",
    "file": "43-migrating-from-imperative.md",
    "group": "Foundations",
    "title": "Migrating from Imperative Code",
    "excerpt": "Migrating from Imperative Code This reference chapter covers Migrating from Imperative Code within the Foundations track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitio"
  },
  {
    "id": "doc-page-44-glossary-of-terms",
    "num": "045",
    "file": "44-glossary-of-terms.md",
    "group": "Foundations",
    "title": "Glossary of Terms",
    "excerpt": "Glossary of Terms This reference chapter covers Glossary of Terms within the Foundations track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time-inde"
  },
  {
    "id": "doc-page-45-numeric-precision-and-overflow",
    "num": "046",
    "file": "45-numeric-precision-and-overflow.md",
    "group": "Lexical & Types",
    "title": "Numeric Precision & Overflow",
    "excerpt": "Numeric Precision & Overflow This reference chapter covers Numeric Precision & Overflow within the Lexical & Types track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitio"
  },
  {
    "id": "doc-page-46-tuples-and-optionals",
    "num": "047",
    "file": "46-tuples-and-optionals.md",
    "group": "Lexical & Types",
    "title": "Tuples & Optional Values",
    "excerpt": "Tuples & Optional Values This reference chapter covers Tuples & Optional Values within the Lexical & Types track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-47-type-aliases-and-inference",
    "num": "048",
    "file": "47-type-aliases-and-inference.md",
    "group": "Lexical & Types",
    "title": "Type Aliases & Inference",
    "excerpt": "Type Aliases & Inference This reference chapter covers Type Aliases & Inference within the Lexical & Types track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-48-string-literals-and-escapes",
    "num": "049",
    "file": "48-string-literals-and-escapes.md",
    "group": "Lexical & Types",
    "title": "String Literals & Escapes",
    "excerpt": "String Literals & Escapes This reference chapter covers String Literals & Escapes within the Lexical & Types track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are"
  },
  {
    "id": "doc-page-49-comments-and-docstrings",
    "num": "050",
    "file": "49-comments-and-docstrings.md",
    "group": "Lexical & Types",
    "title": "Comments & Docstrings",
    "excerpt": "Comments & Docstrings This reference chapter covers Comments & Docstrings within the Lexical & Types track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explici"
  },
  {
    "id": "doc-page-50-visibility-and-exports",
    "num": "051",
    "file": "50-visibility-and-exports.md",
    "group": "Temporal State",
    "title": "Visibility & Module Exports",
    "excerpt": "Visibility & Module Exports This reference chapter covers Visibility & Module Exports within the Temporal State track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions "
  },
  {
    "id": "doc-page-51-local-let-bindings",
    "num": "052",
    "file": "51-local-let-bindings.md",
    "group": "Temporal State",
    "title": "Local Let Bindings",
    "excerpt": "Local Let Bindings This reference chapter covers Local Let Bindings within the Temporal State track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time"
  },
  {
    "id": "doc-page-52-bounded-for-loops",
    "num": "053",
    "file": "52-bounded-for-loops.md",
    "group": "Temporal State",
    "title": "Bounded For Loops",
    "excerpt": "Bounded For Loops This reference chapter covers Bounded For Loops within the Temporal State track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time-i"
  },
  {
    "id": "doc-page-53-lookback-windows",
    "num": "054",
    "file": "53-lookback-windows.md",
    "group": "Temporal State",
    "title": "Multi-Tick Lookback Windows",
    "excerpt": "Multi-Tick Lookback Windows This reference chapter covers Multi-Tick Lookback Windows within the Temporal State track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions "
  },
  {
    "id": "doc-page-54-conditional-state-updates",
    "num": "055",
    "file": "54-conditional-state-updates.md",
    "group": "Temporal State",
    "title": "Conditional State Updates",
    "excerpt": "Conditional State Updates This reference chapter covers Conditional State Updates within the Temporal State track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are "
  },
  {
    "id": "doc-page-55-combining-constraints",
    "num": "056",
    "file": "55-combining-constraints.md",
    "group": "Constraints & Proofs",
    "title": "Combining Constraints",
    "excerpt": "Combining Constraints This reference chapter covers Combining Constraints within the Constraints & Proofs track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are ex"
  },
  {
    "id": "doc-page-56-diagnostic-error-codes",
    "num": "057",
    "file": "56-diagnostic-error-codes.md",
    "group": "Constraints & Proofs",
    "title": "Diagnostic Error Codes",
    "excerpt": "Diagnostic Error Codes This reference chapter covers Diagnostic Error Codes within the Constraints & Proofs track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are "
  },
  {
    "id": "doc-page-57-counterexample-traces",
    "num": "058",
    "file": "57-counterexample-traces.md",
    "group": "Constraints & Proofs",
    "title": "Reading Counterexamples",
    "excerpt": "Reading Counterexamples This reference chapter covers Reading Counterexamples within the Constraints & Proofs track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions ar"
  },
  {
    "id": "doc-page-58-proof-receipts-format",
    "num": "059",
    "file": "58-proof-receipts-format.md",
    "group": "Constraints & Proofs",
    "title": "Proof Receipts Format",
    "excerpt": "Proof Receipts Format This reference chapter covers Proof Receipts Format within the Constraints & Proofs track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are ex"
  },
  {
    "id": "doc-page-59-tuning-solver-bounds",
    "num": "060",
    "file": "59-tuning-solver-bounds.md",
    "group": "Constraints & Proofs",
    "title": "Tuning Solver Bounds",
    "excerpt": "Tuning Solver Bounds This reference chapter covers Tuning Solver Bounds within the Constraints & Proofs track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are expl"
  },
  {
    "id": "doc-page-60-pruning-vs-runtime-panics",
    "num": "061",
    "file": "60-pruning-vs-runtime-panics.md",
    "group": "Branching & Replay",
    "title": "Pruning vs. Runtime Errors",
    "excerpt": "Pruning vs. Runtime Errors This reference chapter covers Pruning vs. Runtime Errors within the Branching & Replay track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transition"
  },
  {
    "id": "doc-page-61-diamond-convergence-patterns",
    "num": "062",
    "file": "61-diamond-convergence-patterns.md",
    "group": "Branching & Replay",
    "title": "Diamond Convergence Patterns",
    "excerpt": "Diamond Convergence Patterns This reference chapter covers Diamond Convergence Patterns within the Branching & Replay track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transi"
  },
  {
    "id": "doc-page-62-trajectory-ids-and-hashes",
    "num": "063",
    "file": "62-trajectory-ids-and-hashes.md",
    "group": "Branching & Replay",
    "title": "Trajectory IDs & Hashes",
    "excerpt": "Trajectory IDs & Hashes This reference chapter covers Trajectory IDs & Hashes within the Branching & Replay track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are "
  },
  {
    "id": "doc-page-63-snapshot-seeding",
    "num": "064",
    "file": "63-snapshot-seeding.md",
    "group": "Branching & Replay",
    "title": "Snapshot Seeding",
    "excerpt": "Snapshot Seeding This reference chapter covers Snapshot Seeding within the Branching & Replay track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time"
  },
  {
    "id": "doc-page-64-replay-verification-protocol",
    "num": "065",
    "file": "64-replay-verification-protocol.md",
    "group": "Branching & Replay",
    "title": "Replay Verification Protocol",
    "excerpt": "Replay Verification Protocol This reference chapter covers Replay Verification Protocol within the Branching & Replay track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transi"
  },
  {
    "id": "doc-page-65-asserting-valid-paths",
    "num": "066",
    "file": "65-asserting-valid-paths.md",
    "group": "Testing & Verification",
    "title": "Asserting Valid Paths",
    "excerpt": "Asserting Valid Paths This reference chapter covers Asserting Valid Paths within the Testing & Verification track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are "
  },
  {
    "id": "doc-page-66-asserting-pruned-paths",
    "num": "067",
    "file": "66-asserting-pruned-paths.md",
    "group": "Testing & Verification",
    "title": "Asserting Pruned Paths",
    "excerpt": "Asserting Pruned Paths This reference chapter covers Asserting Pruned Paths within the Testing & Verification track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions ar"
  },
  {
    "id": "doc-page-67-property-style-sweeps",
    "num": "068",
    "file": "67-property-style-sweeps.md",
    "group": "Testing & Verification",
    "title": "Property-Style Sweeps",
    "excerpt": "Property-Style Sweeps This reference chapter covers Property-Style Sweeps within the Testing & Verification track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are "
  },
  {
    "id": "doc-page-68-golden-hash-testing",
    "num": "069",
    "file": "68-golden-hash-testing.md",
    "group": "Testing & Verification",
    "title": "Golden Hash Testing",
    "excerpt": "Golden Hash Testing This reference chapter covers Golden Hash Testing within the Testing & Verification track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are expl"
  },
  {
    "id": "doc-page-69-ci-test-integration",
    "num": "070",
    "file": "69-ci-test-integration.md",
    "group": "Testing & Verification",
    "title": "CI Test Integration",
    "excerpt": "CI Test Integration This reference chapter covers CI Test Integration within the Testing & Verification track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are expl"
  },
  {
    "id": "doc-page-70-pattern-double-entry-ledger",
    "num": "071",
    "file": "70-pattern-double-entry-ledger.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Double-Entry Ledger",
    "excerpt": "Pattern: Double-Entry Ledger This reference chapter covers Pattern: Double-Entry Ledger within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transit"
  },
  {
    "id": "doc-page-71-pattern-escrow-workflow",
    "num": "072",
    "file": "71-pattern-escrow-workflow.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Escrow Workflow",
    "excerpt": "Pattern: Escrow Workflow This reference chapter covers Pattern: Escrow Workflow within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are"
  },
  {
    "id": "doc-page-72-pattern-rate-limiter",
    "num": "073",
    "file": "72-pattern-rate-limiter.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Token-Bucket Rate Limiter",
    "excerpt": "Pattern: Token-Bucket Rate Limiter This reference chapter covers Pattern: Token-Bucket Rate Limiter within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, s"
  },
  {
    "id": "doc-page-73-pattern-quorum-consensus",
    "num": "074",
    "file": "73-pattern-quorum-consensus.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Quorum Consensus",
    "excerpt": "Pattern: Quorum Consensus This reference chapter covers Pattern: Quorum Consensus within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions a"
  },
  {
    "id": "doc-page-74-pattern-state-machines",
    "num": "075",
    "file": "74-pattern-state-machines.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Finite State Machines",
    "excerpt": "Pattern: Finite State Machines This reference chapter covers Pattern: Finite State Machines within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state tra"
  },
  {
    "id": "doc-page-75-pattern-order-matching",
    "num": "076",
    "file": "75-pattern-order-matching.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Order Matching",
    "excerpt": "Pattern: Order Matching This reference chapter covers Pattern: Order Matching within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-76-pattern-retry-backoff",
    "num": "077",
    "file": "76-pattern-retry-backoff.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Retry & Backoff",
    "excerpt": "Pattern: Retry & Backoff This reference chapter covers Pattern: Retry & Backoff within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are"
  },
  {
    "id": "doc-page-77-pattern-discrete-physics",
    "num": "078",
    "file": "77-pattern-discrete-physics.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Discrete Physics",
    "excerpt": "Pattern: Discrete Physics This reference chapter covers Pattern: Discrete Physics within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions a"
  },
  {
    "id": "doc-page-78-pattern-access-control",
    "num": "079",
    "file": "78-pattern-access-control.md",
    "group": "Standard Cookbook",
    "title": "Pattern: Access Control",
    "excerpt": "Pattern: Access Control This reference chapter covers Pattern: Access Control within the Standard Cookbook track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-79-cli-check-deep-dive",
    "num": "080",
    "file": "79-cli-check-deep-dive.md",
    "group": "CLI & Compiler",
    "title": "veyl check Deep Dive",
    "excerpt": "veyl check Deep Dive This reference chapter covers veyl check Deep Dive within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, "
  },
  {
    "id": "doc-page-80-cli-run-deep-dive",
    "num": "081",
    "file": "80-cli-run-deep-dive.md",
    "group": "CLI & Compiler",
    "title": "veyl run Deep Dive",
    "excerpt": "veyl run Deep Dive This reference chapter covers veyl run Deep Dive within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time"
  },
  {
    "id": "doc-page-81-cli-fmt-and-style",
    "num": "082",
    "file": "81-cli-fmt-and-style.md",
    "group": "CLI & Compiler",
    "title": "veyl fmt & Code Style",
    "excerpt": "veyl fmt & Code Style This reference chapter covers veyl fmt & Code Style within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit"
  },
  {
    "id": "doc-page-82-cli-doctor-diagnostics",
    "num": "083",
    "file": "82-cli-doctor-diagnostics.md",
    "group": "CLI & Compiler",
    "title": "veyl doctor Diagnostics",
    "excerpt": "veyl doctor Diagnostics This reference chapter covers veyl doctor Diagnostics within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are expl"
  },
  {
    "id": "doc-page-83-veylc-hir-and-mir",
    "num": "084",
    "file": "83-veylc-hir-and-mir.md",
    "group": "CLI & Compiler",
    "title": "veylc HIR & MIR Inspection",
    "excerpt": "veylc HIR & MIR Inspection This reference chapter covers veylc HIR & MIR Inspection within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions ar"
  },
  {
    "id": "doc-page-84-veylc-smt2-backend",
    "num": "085",
    "file": "84-veylc-smt2-backend.md",
    "group": "CLI & Compiler",
    "title": "veylc SMT-LIB2 Backend",
    "excerpt": "veylc SMT-LIB2 Backend This reference chapter covers veylc SMT-LIB2 Backend within the CLI & Compiler track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explic"
  },
  {
    "id": "doc-page-85-loom-init-and-add",
    "num": "086",
    "file": "85-loom-init-and-add.md",
    "group": "Veyll Loom",
    "title": "loom init & loom add",
    "excerpt": "loom init & loom add This reference chapter covers loom init & loom add within the Veyll Loom track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, time"
  },
  {
    "id": "doc-page-86-loom-pack-and-publish",
    "num": "087",
    "file": "86-loom-pack-and-publish.md",
    "group": "Veyll Loom",
    "title": "loom pack & loom publish",
    "excerpt": "loom pack & loom publish This reference chapter covers loom pack & loom publish within the Veyll Loom track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explic"
  },
  {
    "id": "doc-page-87-loom-why-compat-audit",
    "num": "088",
    "file": "87-loom-why-compat-audit.md",
    "group": "Veyll Loom",
    "title": "loom why, compat & audit",
    "excerpt": "loom why, compat & audit This reference chapter covers loom why, compat & audit within the Veyll Loom track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explic"
  },
  {
    "id": "doc-page-88-loom-lockfile-resolution",
    "num": "089",
    "file": "88-loom-lockfile-resolution.md",
    "group": "Veyll Loom",
    "title": "veyl.lock Resolution Rules",
    "excerpt": "veyl.lock Resolution Rules This reference chapter covers veyl.lock Resolution Rules within the Veyll Loom track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are ex"
  },
  {
    "id": "doc-page-89-loom-offline-mirrors",
    "num": "090",
    "file": "89-loom-offline-mirrors.md",
    "group": "Veyll Loom",
    "title": "Offline & Private Mirrors",
    "excerpt": "Offline & Private Mirrors This reference chapter covers Offline & Private Mirrors within the Veyll Loom track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are expl"
  },
  {
    "id": "doc-page-90-trace-binary-format",
    "num": "091",
    "file": "90-trace-binary-format.md",
    "group": "Veyll Trace",
    "title": ".vyltrace Binary Format",
    "excerpt": ".vyltrace Binary Format This reference chapter covers .vyltrace Binary Format within the Veyll Trace track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explici"
  },
  {
    "id": "doc-page-91-trace-delta-watches",
    "num": "092",
    "file": "91-trace-delta-watches.md",
    "group": "Veyll Trace",
    "title": "Watch Expressions & delta(Path)",
    "excerpt": "Watch Expressions & delta(Path) This reference chapter covers Watch Expressions & delta(Path) within the Veyll Trace track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transit"
  },
  {
    "id": "doc-page-92-trace-multi-timeline-diff",
    "num": "093",
    "file": "92-trace-multi-timeline-diff.md",
    "group": "Veyll Trace",
    "title": "Multi-Timeline Diffing",
    "excerpt": "Multi-Timeline Diffing This reference chapter covers Multi-Timeline Diffing within the Veyll Trace track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit,"
  },
  {
    "id": "doc-page-93-trace-tui-and-web",
    "num": "094",
    "file": "93-trace-tui-and-web.md",
    "group": "Veyll Trace",
    "title": "trace-tui & Offline trace-web",
    "excerpt": "trace-tui & Offline trace-web This reference chapter covers trace-tui & Offline trace-web within the Veyll Trace track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions"
  },
  {
    "id": "doc-page-94-trace-sarif-and-junit",
    "num": "095",
    "file": "94-trace-sarif-and-junit.md",
    "group": "Veyll Trace",
    "title": "SARIF & JUnit CI Exporters",
    "excerpt": "SARIF & JUnit CI Exporters This reference chapter covers SARIF & JUnit CI Exporters within the Veyll Trace track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-95-vscode-lsp-and-hover",
    "num": "096",
    "file": "95-vscode-lsp-and-hover.md",
    "group": "VS Code & Tooling",
    "title": "LSP Diagnostics & Hover",
    "excerpt": "LSP Diagnostics & Hover This reference chapter covers LSP Diagnostics & Hover within the VS Code & Tooling track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are e"
  },
  {
    "id": "doc-page-96-vscode-dap-reverse-step",
    "num": "097",
    "file": "96-vscode-dap-reverse-step.md",
    "group": "VS Code & Tooling",
    "title": "DAP Reverse-Stepping",
    "excerpt": "DAP Reverse-Stepping This reference chapter covers DAP Reverse-Stepping within the VS Code & Tooling track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explici"
  },
  {
    "id": "doc-page-97-vscode-webview-panels",
    "num": "098",
    "file": "97-vscode-webview-panels.md",
    "group": "VS Code & Tooling",
    "title": "TimelineDag & ProofInspector Panels",
    "excerpt": "TimelineDag & ProofInspector Panels This reference chapter covers TimelineDag & ProofInspector Panels within the VS Code & Tooling track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll,"
  },
  {
    "id": "doc-page-98-vscode-settings-and-icons",
    "num": "099",
    "file": "98-vscode-settings-and-icons.md",
    "group": "VS Code & Tooling",
    "title": "Workspace Settings & 12 File Icons",
    "excerpt": "Workspace Settings & 12 File Icons This reference chapter covers Workspace Settings & 12 File Icons within the VS Code & Tooling track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, s"
  },
  {
    "id": "doc-page-99-formal-operational-semantics",
    "num": "100",
    "file": "99-formal-operational-semantics.md",
    "group": "Formal Spec",
    "title": "Operational Semantics",
    "excerpt": "Operational Semantics This reference chapter covers Operational Semantics within the Formal Spec track of the Veyll 1.0 manual. Every rule and example below is deterministic across Linux, macOS, and Windows. Overview In Veyll, state transitions are explicit, t"
  }
];
