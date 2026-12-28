---
group: Guarantees & Spec
title: Canonical .vylpkg & Signatures
---

# Canonical `.vylpkg` & Signatures

Supply-chain trust in Veyll Loom rests on a simple principle: **if you build the same package from the same source commit, you must get the exact same `.vylpkg` byte stream**—and every published archive must carry verifiable cryptographic proof of both who built it and what invariants it passed.

## Canonical `.vylpkg` Archive Layout

A `.vylpkg` file is a deterministic Zstandard-compressed POSIX tar archive (`tar.zst`). To guarantee bit-identical archives across operating systems, `loom pack` enforces six normalization rules on every entry:

| Field / Property | Canonical Rule |
|---|---|
| Entry order | Sorted strictly in lexicographical UTF-8 byte order (`BTreeSet<Path>`) |
| Modification time (`mtime`) | Fixed to `0` (`1970-01-01T00:00:00Z`) |
| Ownership (`uid` / `gid` / names) | Zeroed (`uid = 0`, `gid = 0`, empty `uname` / `gname`) |
| File mode (`mode`) | Normalized to `0644` (regular files) or `0755` (directories/executables) |
| Line endings | Text files (`.vyl`, `.toml`, `.md`, `.json`) normalized to LF (`\n`) |
| Zstd compression | Deterministic single-threaded frame with fixed window log and checksum |

### Standard Archive Contents

```text
@veyll-ledger-1.4.2.vylpkg
├── META/
│   ├── manifest.json       # Canonical JSON of veyl.toml + resolved class (knot|strand|weave)
│   └── proofs.json         # SMT solver receipts & invariant hashes for exported invariants
├── src/
│   └── main.vyl            # Source modules
└── veyl.toml               # Original package manifest
```

## `META/proofs.json` SMT Receipts

Whenever a package exports `invariant` contracts, `loom pack` invokes `veylc verify` and embeds the resulting proof certificates inside `META/proofs.json`. Each receipt records:
- The invariant name and canonical AST digest
- The SMT solver backend version and result (`unsat` / `verified`)
- The BLAKE3 digest of the verified source files

This lets downstream consumers verify invariant proofs offline using `loom audit --tlog` without re-running expensive symbolic proofs from scratch.

## Cryptographic Signatures (Ed25519 + OIDC + M-of-N)

Publishing to Veyll Loom requires two layers of cryptographic provenance:

1. **Maintainer Ed25519 Signature**: The `.vylpkg` BLAKE3 digest is signed with the publisher's Ed25519 key.
2. **OIDC Workload Provenance**: CI publishers (such as GitHub Actions) attach a short-lived OIDC identity token binding the artifact to an exact repository, tag, and commit SHA.
3. **Optional M-of-N Multi-Sig**: High-assurance Weaves (such as financial ledgers) can configure `[security] threshold = "2-of-3"` in `veyl.toml`, requiring `M` distinct maintainer Ed25519 signatures before `loom publish` accepts the release.

## `loom-tlog` Merkle Transparency Log

Every accepted `.vylpkg` publication is appended to **`loom-tlog`**, an append-only BLAKE3 Merkle transparency log. Each entry receives a monotonic `tlog_index` (recorded in `veyl.lock`) and a cryptographic inclusion proof, ensuring that neither the registry nor a compromised mirror can silently swap or backdate a published package.
