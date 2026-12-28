---
group: Loom, Trace & VS Code
title: Publishing & loom-tlog
---

# Publishing & `loom-tlog`

Before a package reaches the Loom registry, it is packed into a canonical `.vylpkg` (`tar.zst`) archive, signed, and appended to the public BLAKE3 Merkle transparency log (`loom-tlog`).

## Packing & Publishing

```bash
loom pack
loom publish
```

`loom pack` normalizes timestamps (`mtime = 0`), enforces LF line endings, and bundles `META/proofs.json` SMT solver receipts alongside your source files.

## Auditing Dependencies (`loom audit`)

Verify every package in `veyl.lock` against `loom-tlog` inclusion proofs and Ed25519/OIDC signatures:

```bash
loom audit --tlog
```

| Command | Purpose |
|---|---|
| `loom pack` | Build a deterministic `.vylpkg` archive locally |
| `loom publish` | Sign and publish `.vylpkg` to Loom and `loom-tlog` |
| `loom audit --tlog` | Verify transparency log proofs and signatures offline |
