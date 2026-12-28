<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/veyll-animated-banner-dark.gif" />
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/veyll-animated-banner-light.gif" />
  <img alt="Veyll — Beyond linear execution." src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/veyll-animated-banner-dark.gif" width="100%">
</picture>

<br><br>

[![Deploy Docs](https://github.com/veyll-lang/docs/actions/workflows/deploy.yml/badge.svg)](https://github.com/veyll-lang/docs/actions/workflows/deploy.yml)
<img alt="veylc" src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/badges/badge-veylc.svg" height="20">
<img alt="constraints" src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/badges/badge-constraints.svg" height="20">
<img alt="determinism" src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/badges/badge-determinism.svg" height="20">
<img alt="license" src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/badges/badge-license.svg" height="20">

[Live Portal](https://veyll-lang.github.io/docs/) · [Veyll Core](https://github.com/veyll-lang/veyll) · [Veyll Loom](https://github.com/veyll-lang/loom) · [Veyll Trace](https://github.com/veyll-lang/trace) · [VS Code Extension](https://open-vsx.org/extension/veyll-lang/veyll)

</div>

---

**Veyll Docs** is the official documentation portal and interactive learning experience for **Veyll**, a temporal constraint-based programming language.

Built as a scroll-choreographed Swiss-architectural instrument, the site maps scrolling directly to discrete logical time ($t = 00 \to 40$)—pairing WebGL/SVG execution graphs, an interactive lesson playground backed by `veyl-sh`, and a lazy-loaded reference manual with `Ctrl+K` / `/` command search.

---

## Portal Choreography (Acts I–XI)

| Act | Section | Focus |
| :--- | :--- | :--- |
| **Act I** | **Home (`#act-hero`)** | Animated Veyll glyph reveal, 1:1 scroll-scrubbed 3D wireframe sparrow morph, and seam-to-spine transition. |
| **Act II** | **Solver (`#act-scrolly`)** | Sticky split scrollytelling illustrating `state`, `constraint NonNeg`, 1:2-slope `branch`, and `✕ PRUNED` / `● VERIFIED`. |
| **Act III** | **Core (`#act-lang`)** | Interactive `.vyl` language reference covering declarations, temporal indexing, and reversible `~>` rules. |
| **Act IV** | **CLI (`#act-cli`)** | `veylc` pipeline (`veyl-syntax → veyl-hir → veyl-solver → veyl-runtime → veyl-diag`) and filterable CLI reference. |
| **Act V** | **Loom (`#act-loom`)** | Package registry taxonomy (**Knot**, **Strand**, **Weave**), `veyl.toml` / `veyl.lock`, and `loom-tlog` pipeline. |
| **Act VI** | **Trace (`#act-trace`)** | Interactive mini-timeline scrubber (`t=00 → 14`), `veyl-trace query`, `delta(Path)` watches, and CI exporters. |
| **Act VII** | **VS Code (`#act-vscode`)** | Interactive editor mockup with `TimelineDagPanel`, `ProofInspectorPanel`, LSP/DAP bridge, and 12 custom file icons. |
| **Act VIII** | **Spec (`#act-spec`)** | Determinism guarantees (`BTreeMap`/`BTreeSet`), canonical `.vylpkg` archives, and BLAKE3 Merkle transparency receipts. |
| **Act IX** | **Tutorial (`#act-tutorial`)** | Modular interactive lessons with live `.vyl` editor, `veyl-sh` terminal, custom scrollbar, and progress tracking. |
| **Act X** | **Docs (`#act-docs`)** | Distraction-free 3-column reference manual with collapsible track navigation, scroll-spy ToC, and playground handoff. |
| **Act XI** | **Quickstart (`#act-footer`)** | Copyable `veyl`, `loom`, and `veyl-trace` quickstart strips above the converging SVG footer. |

---

## Reference Manual Tracks

| Track | Range | Coverage |
| :--- | :--- | :--- |
| **Foundations** | `001–007` | Temporal mental model, `veylup` toolchain install, project layout, first safe ledger, and glossary. |
| **Language Syntax & Types** | `008–018` | Lexical rules, keywords, scalar types, operators, structs, enums, pattern matching, and precision. |
| **Temporal State** | `019–028` | `state Name(t)`, `t - 1` lookbacks, `t + 1` transitions, pure `fn`, and atomic multi-state updates. |
| **Constraints & Proofs** | `029–038` | Standing rules, cross-module invariants, `forall`/`exists`, diagnostics, counterexamples, and solver tuning. |
| **Branching & Replay** | `039–047` | `branch` forking, `~>` reversibility, fan-out control, trajectory hashes, and replay verification. |
| **Testing & Verification** | `048–053` | Built-in `test`/`assert`, asserting valid and pruned paths, property sweeps, golden hashes, and CI. |
| **Standard Cookbook** | `054–062` | Double-entry ledgers, escrow, rate limiters, quorum consensus, FSMs, order matching, and physics. |
| **CLI & Compiler** | `063–073` | `veyl new`, `check`, `run`, `trace`, `test`, `fmt`, `doctor`, `veylc` HIR/MIR/SMT-LIB2, and exit codes. |
| **Veyll Loom** | `074–081` | **Knot**, **Strand**, **Weave**, `veyl.toml`, `veyl.lock`, `loom` commands, `loom-tlog`, and offline mirrors. |
| **Veyll Trace** | `082–088` | Query language, watches & `delta(Path)`, `.vyltrace` format, multi-timeline diffs, TUI/Web, SARIF & JUnit. |
| **VS Code & Tooling** | `089–093` | Extension overview, LSP diagnostics & hover, DAP reverse-stepping, Webviews, settings, and icons. |
| **Formal Spec** | `094–100` | EBNF grammar, temporal type judgements, operational semantics, SMT translation, and stability. |

---

## Local Development

```sh
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build production bundle to dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Repository Structure

```text
docs/
├── .github/workflows/
│   └── deploy.yml          # GitHub Pages build & deployment workflow
├── public/                 # Favicon, PWA icons, site.webmanifest, and og-image.png
├── src/
│   ├── data/               # Navigation metadata, CLI matrices, and generated manualIndex.js
│   ├── lessons/            # Modular interactive Markdown lessons with .vyl starter code
│   ├── manual/             # Group-ordered reference manual Markdown chapters (001–100)
│   ├── modules/            # Lenis/GSAP choreography, Three.js 3D bird, custom cursor, search, playground
│   ├── styles/             # Design tokens (Obsidian & Paper Chalk), layout, and glassmorphic components
│   └── main.js             # Application entry point
├── index.html              # Single-page editorial shell and SVG/canvas stages
├── package.json            # Vite + GSAP + Lenis + Three.js dependencies
└── vite.config.js          # Base path (/docs/) and static build configuration
```

---

## Ecosystem

- **Language & Compiler:** [`veyll-lang/veyll`](https://github.com/veyll-lang/veyll)
- **Package Registry:** [`veyll-lang/loom`](https://github.com/veyll-lang/loom) · [Registry](https://veyll-lang.github.io/loom/)
- **Temporal Debugger:** [`veyll-lang/trace`](https://github.com/veyll-lang/trace)
- **VS Code Extension:** [`veyll-lang/vscode`](https://github.com/veyll-lang/vscode) · [Open VSX](https://open-vsx.org/extension/veyll-lang/veyll)

---

## License

Dual-licensed under MIT or Apache-2.0, at your option.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/footer-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/footer-light.svg" />
    <img alt="Veyll — Beyond linear execution." src="https://raw.githubusercontent.com/veyll-lang/veyll/main/assets/readme/footer-dark.svg" width="100%" />
  </picture>
</p>
