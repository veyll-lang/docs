---
group: Loom, Trace & VS Code
title: Watches, Diffs & Exporters
---

# Watches, Diffs & Exporters

Beyond ad-hoc queries, `veyl-trace` provides live watch expressions, multi-timeline diffing, CI report exporters, and an offline browser inspector.

## Watch Expressions (`trace-tui`)

Inside the terminal UI (`trace-tui`) or VS Code debugger, pin watch expressions to track values as you step forward or backward:

```bash
watch Account.Balance
watch Balance(t - 1)
watch delta(Balance)
```

## Multi-Timeline Diffing

Compare two candidate timelines side by side—for instance, comparing a surviving `#01` timeline against a pruned `#03` timeline:

```bash
veyl-trace diff --timelines #01,#03 run_0x9f2a.vyltrace
```

## CI Exporters & Offline Web UI (`trace-web`)

| Command | Output |
|---|---|
| `veyl-trace export --format sarif run.vyltrace` | SARIF 2.1.0 report for GitHub Code Scanning |
| `veyl-trace export --format junit run.vyltrace` | JUnit XML report for CI test dashboards |
| `veyl-trace serve run.vyltrace --open` | Launches `trace-web` offline inspector in your browser |
