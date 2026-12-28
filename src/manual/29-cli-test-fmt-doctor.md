---
group: CLI & Compiler
title: veyl test, fmt & doctor
---

# `veyl test`, `fmt` & `doctor`

Beyond checking and running, `veyl` includes built-in commands for running unit tests, formatting source files, and diagnosing your local environment.

## `veyl test <path>`

Executes all `test { ... }` blocks in a `.vyl` file, a `.vyltest` file, or an entire directory. Every `assert` statement is verified across all surviving timelines.

```bash
veyl test src/main.vyl
veyl test tests/
```

## `veyl fmt <path>`

Formats `.vyl` files to the canonical Veyll style (2-space indentation, consistent spacing around `~>` and `:`, and normalized LF line endings). Pass `--check` in CI to fail if any file is unformatted:

```bash
veyl fmt src/main.vyl
veyl fmt --check src/main.vyl
```

## `veyl doctor`

Inspects your installed `veyl`, `veylc`, and `veyl-trace` binaries, verifies `std/` library resolution, and reports any missing PATH entries or version mismatches.

| Command | Use Case |
|---|---|
| `veyl test` | Run `test` and `assert` blocks locally or in CI |
| `veyl fmt --check` | Enforce canonical formatting in pull requests |
| `veyl doctor` | Troubleshoot toolchain installation and `std/` paths |
