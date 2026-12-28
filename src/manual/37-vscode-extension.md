---
group: Loom, Trace & VS Code
title: Veyll for VS Code
---

# Veyll for VS Code (`veyll-lang.veyll`)

The official `veyll-lang.veyll` extension connects your editor directly to `veyl lsp` and the DAP reverse-stepping debugger.

## Installation

```bash
code --install-extension veyll-lang.veyll
```

- **Open VSX Registry**: [open-vsx.org/extension/veyll-lang/veyll](https://open-vsx.org/extension/veyll-lang/veyll)
- **Direct `.vsix` Download (v1.0.5)**: [veyll-1.0.5.vsix](https://github.com/veyll-lang/vscode/releases/download/v1.0.5/veyll-1.0.5.vsix)

## What You Get

- **Live LSP Diagnostics**: Inline underlines and explanations the moment a `constraint` or type rule is violated.
- **DAP Reverse-Stepping**: Full `stepBack` and `reverseContinue` controls over `.vyltrace` snapshots.
- **Custom Webview Panels**: `TimelineDagPanel` (`trace-sidebar.svg`) for visual `1:2`-slope DAG inspection and `ProofInspectorPanel` (`loom-sidebar.svg`) for viewing `META/proofs.json` receipts.
- **12 Custom File Icons**: Distinct icons for `.vyl`, `.vyltrace`, `veyl.toml`, `veyl.lock`, `.vylc`, `.vylspec`, `.vyltest`, `.vylpkg`, `.vylidx`, `.vylproof`, `loom.toml`, and `.vylfmt`.
