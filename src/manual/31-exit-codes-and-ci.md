---
group: CLI & Compiler
title: Exit Codes & CI
---

# Exit Codes & CI Integration

Every command in `veyl` and `veylc` follows strict, predictable exit codes so automated pipelines can gate merges on constraint verification, formatting, and unit tests.

## Standard Exit Codes

| Code | Meaning | Typical Cause |
|---|---|---|
| `0` | Success | All timelines checked (`>= 1` valid), tests passed, or formatting matched |
| `1` | Verification or compilation failure | Syntax/type error, `assert` failure, or all timelines pruned |
| `2` | Usage error | Unknown subcommand, invalid flag, or missing file path |

## Recommended CI Pipeline

A clean GitHub Actions or GitLab CI workflow runs four fast steps:

```bash
veyl fmt --check src/
veyl check src/main.vyl
veyl test src/main.vyl
veylc verify src/main.vyl
```

## Auditing & Determinism Checks

Run `veyl audit` to execute built-in security, determinism, and accessibility checks across your workspace before cutting a release:

```bash
veyl audit
```

If your project uses `veyl.toml` dependencies, add `veyl lock --check` (or `loom audit --tlog`) to confirm every dependency matches its pinned BLAKE3 digest in `veyl.lock`.
