---
group: CLI & Compiler
title: veyl run & veyl trace
---

# `veyl run` & `veyl trace`

Once `veyl check` confirms your constraints hold, `veyl run` executes the verified timelines and `veyl trace` visualizes every step in your terminal.

## `veyl run <file.vyl>`

Executes all valid timelines deterministically and prints each surviving trajectory alongside its short and full 256-bit BLAKE3 state hash.

```bash
veyl run src/main.vyl
```

## `veyl trace <file.vyl>`

Prints an ASCII timeline branch graph showing every `t = 00 → t = N` transition, reversible no-op markers, active constraint planes, pruned branches, and convergence points.

```bash
veyl trace src/main.vyl
```

## `veyl replay <bundle.vyltrace>`

Replays and verifies a portable `.vyltrace` bundle without re-running the full branch search, confirming that the recorded transitions still match the bundle's state hash.

### Quick Comparison

| Command | Primary Output |
|---|---|
| `veyl run` | Verified timeline hashes (`● VERIFIED`) |
| `veyl trace` | Step-by-step transition tree + constraint planes (`●`, `✕`, `▲`) |
| `veyl replay` | Verification of an exported `.vyltrace` bundle |
