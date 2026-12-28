---
group: Foundations
title: Installing the Toolchain
---

# Installing the Toolchain

Veyll ships as a cohesive, zero-dependency toolchain. One installation gives you four complementary binaries:

| Binary | Role |
|---|---|
| `veyl` | Primary CLI for scaffolding, checking, running, tracing, and testing |
| `veylc` | Compiler backend for IR emission, SMT-LIB2 export, and bytecode/Wasm builds |
| `loom` | Content-addressed package manager for Knots, Strands, and Weaves |
| `veyl-trace` | Query engine, multi-timeline diff tool, and offline trace inspector |

## Install on macOS & Linux

Run the official installer script in your terminal, then reload your shell profile:

```bash
curl -fsSL https://raw.githubusercontent.com/veyll-lang/veyll/main/scripts/veylup.sh | sh
veyl doctor
```

## Install on Windows (PowerShell)

Run the PowerShell installer, which places the binaries in `%USERPROFILE%\.veyll\bin` and updates your user `PATH`:

```bash
irm https://raw.githubusercontent.com/veyll-lang/veyll/main/scripts/veylup.ps1 | iex
veyl doctor
```

## Verifying Your Installation

`veyl doctor` inspects your local environment and confirms that `veyl`, `veylc`, `veyl-trace`, and the standard library (`std/`) are reachable:

```bash
veyl doctor
veyl --version
```

If `veyl` is not found immediately after installing, open a new terminal window so your updated `PATH` takes effect.

## Updating & Uninstalling

The toolchain includes built-in lifecycle commands managed by `veylup`:

| Command | Action |
|---|---|
| `veyl update` | Upgrade `veyl`, `veylc`, and `veyl-trace` to the latest release |
| `veyl doctor` | Verify binary paths, versions, and `std/` availability |
| `veyl uninstall` | Remove the toolchain cleanly from `~/.veyll` |

> Tip: If you use Visual Studio Code, install the `veyll-lang.veyll` extension right after running `veyl doctor` so your editor picks up the local language server (`veyl lsp`) automatically.
