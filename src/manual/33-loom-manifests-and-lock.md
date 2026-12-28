---
group: Loom, Trace & VS Code
title: veyl.toml & veyl.lock
---

# Authoring `veyl.toml` & `veyl.lock`

Every Loom package is configured by `veyl.toml` and pinned by `veyl.lock`.

## `veyl.toml` Schema

```toml
[package]
name = "@veyll/my-ledger"
version = "1.0.0"
class = "weave"          # knot | strand | weave
edition = "2026"

[dependencies]
"@veyll/non-neg" = "^1.1.0"
"@veyll/ledger" = "^1.4.2"

[constraints]
determinism = "strict"
tlog_verify = true
```

## `veyl.lock` Pinning

`loom-resolver` resolves SemVer ranges alongside `[constraints]` compatibility and writes `veyl.lock`:

```toml
version = 1

[[package]]
name = "@veyll/non-neg"
version = "1.1.0"
class = "knot"
blake3 = "9f2a8c10d4e21b7a3f90c41e"
tlog_index = 48192
ed25519_sig = "sig:ed25519:7a91..e30b"
```

| Command | Action |
|---|---|
| `loom add <pkg>` | Add dependency and update `veyl.lock` |
| `loom why <pkg>` | Explain why a transitive dependency is present |
| `loom compat` | Verify invariant compatibility across dependencies |
