import { MANUAL_INDEX } from './manualIndex.js';

const manualLoaders = import.meta.glob('../manual/*.md', { query: '?raw', import: 'default' });
const markdownCache = new Map();

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: normalized };
  const meta = {};
  match[1].split('\n').forEach((line) => {
    const idx = line.indexOf(':');
    if (idx > 0) {
      meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  });
  return { meta, body: match[2].trim() };
}

export async function loadDocPageMarkdown(file) {
  if (markdownCache.has(file)) return markdownCache.get(file);
  const loader = manualLoaders[`../manual/${file}`];
  if (!loader) return '';
  const raw = await loader();
  const { body } = parseFrontmatter(raw);
  markdownCache.set(file, body);
  return body;
}

export const DOC_PAGES = MANUAL_INDEX;

export const DOC_GROUPS = Array.from(
  DOC_PAGES.reduce((map, page) => {
    if (!map.has(page.group)) map.set(page.group, []);
    map.get(page.group).push(page);
    return map;
  }, new Map())
).map(([group, pages]) => ({ group, pages }));

export const ACT_SECTIONS = [
  { id: '#act-hero', act: 'ACT I', slug: 'hero-origin', nav: 'hero', tickStart: 0, tickEnd: 3 },
  { id: '#act-scrolly', act: 'ACT II', slug: 'time-dimension', nav: 'solver', tickStart: 4, tickEnd: 7 },
  { id: '#act-lang', act: 'ACT III', slug: 'vyl-reference', nav: 'core', tickStart: 8, tickEnd: 11 },
  { id: '#act-cli', act: 'ACT IV', slug: 'veylc-solver', nav: 'cli', tickStart: 12, tickEnd: 15 },
  { id: '#act-loom', act: 'ACT V', slug: 'loom-resolver', nav: 'loom', tickStart: 16, tickEnd: 19 },
  { id: '#act-trace', act: 'ACT VI', slug: 'trace-replay', nav: 'trace', tickStart: 20, tickEnd: 23 },
  { id: '#act-vscode', act: 'ACT VII', slug: 'vscode-dap', nav: 'vscode', tickStart: 24, tickEnd: 27 },
  { id: '#act-spec', act: 'ACT VIII', slug: 'guarantees-trust', nav: 'spec', tickStart: 28, tickEnd: 31 },
  { id: '#act-tutorial', act: 'ACT IX', slug: 'tutorial-playground', nav: 'tutorial', tickStart: 32, tickEnd: 35 },
  { id: '#act-docs', act: 'ACT X', slug: 'reference-docs', nav: 'docs', tickStart: 36, tickEnd: 39 },
  { id: '#act-footer', act: 'ACT XI', slug: 'quickstart', nav: 'docs', tickStart: 40, tickEnd: 40 },
];

export const TIMELINE_TICKS = Array.from({ length: 41 }, (_, tick) => {
  const meta = ACT_SECTIONS.find((a) => tick >= a.tickStart && tick <= a.tickEnd) || ACT_SECTIONS[ACT_SECTIONS.length - 1];
  const hexA = ((0x7c1a + tick * 0x0137) & 0xffff).toString(16).padStart(4, '0');
  const hexB = ((0x00f2 + tick * 0x02a9) & 0xffff).toString(16).padStart(4, '0');
  const hash = tick === 16 ? '0x9f2a..c41e' : `0x${hexA}..${hexB}`;
  return { tick, act: meta.act, slug: meta.slug, hash, target: meta.id, nav: meta.nav };
});

export const LANG_REF_TABS = {
  declarations: {
    label: 'Declarations',
    body: 'A Veyll program is built from three clear ideas: <code>state</code> (values that change over time), <code>constraint</code> (rules that must always hold), and <code>branch</code> (possible next steps).',
    code: `state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }

fn fee(amt: Int) -> Int { return amt / 100 }

branch settle(amt: Int) {
  commit ~> Balance(t+1) = Balance(t) - amt - fee(amt)
  revert ~> Balance(t+1) = Balance(t)
}`,
  },
  types: {
    label: 'Types & Indexing',
    body: 'Veyll supports <code>Int</code>, <code>Float</code>, <code>Bool</code>, and <code>String</code>. Because every state is indexed by a tick <code>t</code>, looking one step back with <code>t - 1</code> or forward with <code>t + 1</code> is always safe and explicit.',
    code: `state Velocity(t) : Float = 0.0
state Active(t)   : Bool  = true
state Label(t)    : String = "nominal"

transition integrate(accel: Float) {
  step ~> Velocity(t+1) = Velocity(t) + accel * 0.016
}`,
  },
  operators: {
    label: 'Arrows & Rules',
    body: 'The arrow <code>~&gt;</code> marks a reversible step from tick <code>t</code> to <code>t + 1</code>. Use <code>forall t</code> for rules that must hold at every step, and <code>exists t</code> for goals that must become true at least once.',
    code: `constraint BoundedDrift {
  forall t: Balance(t) >= 0 && Balance(t) <= 100000
}

constraint RecoveryExists {
  exists t: Balance(t) == 1000
}`,
  },
};

export const LANG_EXAMPLES = {
  ledger: {
    filename: 'ledger.vyl',
    code: `state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }

branch settle(amount: Int) {
  commit ~> Balance(t+1) = Balance(t) - amount
  revert ~> Balance(t+1) = Balance(t)
}`,
    output: `$ veyl check ledger.vyl
● [t=00..14] NonNeg satisfied on branch #01 (Balance = 750)
✕ [t=08]     Pruned branch #03: NonNeg violated (got -50)
● VERIFIED   blake3=0x9f2a..c41e`,
    diff: `--- branch #03 (pruned)
+++ branch #01 (verified)
@@ t=08 @@
- Balance(t=08) = -50   [✕ NonNeg violated]
+ Balance(t=08) = 750   [● NonNeg satisfied]`,
  },
  consensus: {
    filename: 'consensus.vyl',
    code: `state Votes(t) : Int = 0
state Term(t)  : Int = 1
constraint Majority { forall t: Votes(t) <= 5 }

branch elect(n: Int) {
  accept ~> Votes(t+1) = Votes(t) + n
  reject ~> Term(t+1)  = Term(t) + 1
}`,
    output: `$ veyl check consensus.vyl
● [t=00..10] Majority satisfied on accept (Votes = 3)
▲ [t=04]     Branched reject -> Term(t=05) = 2
● VERIFIED   blake3=0xa41c..880e`,
    diff: `--- accept
+++ reject
@@ t=05 @@
- Votes(t=05) = 3, Term(t=05) = 1
+ Votes(t=05) = 0, Term(t=05) = 2`,
  },
  pendulum: {
    filename: 'pendulum.vyl',
    code: `state Angle(t) : Float = 0.25
state Omega(t) : Float = 0.0
constraint EnergyBound { forall t: Angle(t) >= -1.57 && Angle(t) <= 1.57 }

transition swing(dt: Float) {
  tick ~> Angle(t+1) = Angle(t) + Omega(t) * dt
}`,
    output: `$ veyl check pendulum.vyl
● [t=00..40] EnergyBound satisfied across 40 ticks
● VERIFIED   blake3=0x44f9..12b0`,
    diff: `t=00 Angle=0.2500 -> t=40 Angle=0.2412 (delta -0.0088)`,
  },
};

export const CLI_COMMANDS = [
  {
    id: 'new',
    cmd: 'veyl new <project>',
    category: 'scaffold',
    desc: 'Create a new Veyll workspace with a starter ledger, manifest (veyl.toml), and trace folder.',
    replay: `$ veyl new my-ledger
● Created my-ledger/veyl.toml
● Created my-ledger/src/main.vyl
● Ready. Run: cd my-ledger && veyl check src/main.vyl`,
  },
  {
    id: 'check',
    cmd: 'veyl check <file.vyl>',
    category: 'verify',
    desc: 'Test every possible branch against your constraints before running anything. Invalid futures are pruned.',
    replay: `$ veyl check src/main.vyl
  ├─ timeline #08  [t=0 → t=03]   ✕ PRUNED     constraint \`NonNeg\` violated at t=03 (got Balance=-200)
  ├─ timeline #09  [t=0 → t=03]   ● VERIFIED   (NonNeg satisfied)
  └─ timeline #15  [t=0 → t=03]   ▲ CONVERGED  → state hash 0xedc5..27e0`,
  },
  {
    id: 'run',
    cmd: 'veyl run <file.vyl>',
    category: 'execute',
    desc: 'Execute valid timelines deterministically and emit their 256-bit BLAKE3 state hashes.',
    replay: `$ veyl run src/main.vyl
  ├─ timeline #09  [t=0 → t=03]   ● VERIFIED   state hash 0xedc5..27e0
  └─ timeline #15  [t=0 → t=03]   ● VERIFIED   state hash 0xedc5..27e0`,
  },
  {
    id: 'trace',
    cmd: 'veyl trace <file.vyl>',
    category: 'debug',
    desc: 'Print the ASCII timeline branch graph with constraint planes and reversible deltas.',
    replay: `$ veyl trace src/main.vyl
  ● timeline #09  [t=0 → t=03]  state hash 0xedc5..27e0
    ├─ t=00 (init)  Balance=1000
    ├─ t=01 (settle::commit)  Balance: 1000 → 600`,
  },
];

export const LOOM_TABS = {
  cli: {
    label: 'Loom CLI',
    code: `# Start a new package (choose knot, strand, or weave)
loom init --class weave

# Install a verified package and pin it in veyl.lock
loom add @veyll/ledger@1.4.2

# Pack a reproducible archive and publish it
loom pack && loom publish

# Inspect why a package is installed or run a security audit
loom why @veyll/blake3
loom compat --target v1.0.0
loom audit --tlog`,
  },
  toml: {
    label: 'veyl.toml',
    code: `[package]
name = "@veyll/my-ledger"
version = "1.0.0"
class = "weave"          # knot | strand | weave
edition = "2026"

[dependencies]
"@veyll/non-neg" = "^1.1.0"
"@veyll/temporal-math" = "^0.4.2"

[constraints]
determinism = "strict"
tlog_verify = true`,
  },
  lock: {
    label: 'veyl.lock',
    code: `# Generated by loom-resolver — commit this file for reproducible builds
version = 1

[[package]]
name = "@veyll/non-neg"
version = "1.1.0"
class = "knot"
blake3 = "9f2a8c10d4e21b7a3f90c41e"
tlog_index = 48192
ed25519_sig = "sig:ed25519:7a91..e30b"`,
  },
};

export const TRACE_FRAMES = Array.from({ length: 15 }, (_, t) => {
  if (t < 4) return { tick: t, balance: 1000, delta: '0', branch: 'origin', status: '● VERIFIED', badgeCls: 'badge-valid', hash: `0x7c1a..0${t}f2`, note: 'Starting state: Balance is initialized to 1000.' };
  if (t < 8) return { tick: t, balance: 1000, delta: '0', branch: 'origin', status: '● VERIFIED', badgeCls: 'badge-valid', hash: `0x84b0..4${t}c1`, note: 'Rule active: NonNeg ensures Balance never drops below 0.' };
  if (t === 8) return { tick: 8, balance: -50, delta: '-1050', branch: '#03 (overdraw)', status: '✕ PRUNED', badgeCls: 'badge-pruned', hash: '0xf45b..0050', note: 'Branch #03 tried to withdraw 1050 (got -50) and was pruned.' };
  if (t < 12) return { tick: t, balance: 750, delta: '-250', branch: '#01 (commit ~>)', status: '▲ BRANCHED', badgeCls: 'badge-branch', hash: `0x2cc7..8${t}a4`, note: 'Branch #01 withdrew 250 cleanly using a reversible ~> step.' };
  return { tick: t, balance: 750, delta: '0', branch: '#01 (converged)', status: '● VERIFIED', badgeCls: 'badge-valid', hash: '0x9f2a..c41e', note: 'Timeline finished with a verified state and proof receipt.' };
});

export const TRACE_FEATURE_TABS = {
  query: {
    label: 'Query Language',
    code: `# Find ticks where Balance changed without hitting a pruned branch
veyl-trace query run_0x9f2a.vyltrace \\
  'between t=04..12 AND (changed(Balance) OR branch =~ "#0[13]") AND NOT status == "PRUNED" | select tick, Balance, delta(Balance)'`,
  },
  watch: {
    label: 'Watch Expressions',
    code: `# Track live values while stepping forward or backward
watch Account.Balance
watch Balance(t - 1)
watch delta(Balance)     # Difference from the previous tick`,
  },
  ci: {
    label: 'Diff, CI & DAP',
    code: `# Compare two branches side by side
veyl-trace diff --timelines #01,#03 run_0x9f2a.vyltrace

# Export CI reports or open the offline browser inspector
veyl-trace export --format sarif run_0x9f2a.vyltrace > report.sarif
veyl-trace export --format junit run_0x9f2a.vyltrace > junit.xml
veyl-trace serve run_0x9f2a.vyltrace --open`,
  },
};

export const VSCODE_FILES = [
  { ext: '.vyl', color: 'var(--accent-indigo)' },
  { ext: '.vyltrace', color: 'var(--accent-amber)' },
  { ext: 'veyl.toml', color: 'var(--accent-mint)' },
  { ext: 'veyl.lock', color: 'var(--accent-mint)' },
  { ext: '.vylc', color: 'var(--accent-blue)' },
  { ext: '.vylspec', color: 'var(--accent-cyan)' },
  { ext: '.vyltest', color: 'var(--accent-vscode)' },
  { ext: '.vylpkg', color: 'var(--accent-mint)' },
  { ext: '.vylidx', color: 'var(--accent-blue)' },
  { ext: '.vylproof', color: 'var(--accent-amber)' },
  { ext: 'loom.toml', color: 'var(--accent-mint)' },
  { ext: '.vylfmt', color: 'var(--text-secondary)' },
];

export const VSCODE_PANES = {
  editor: `// ledger.vyl — Inline diagnostics from veyll-lang.veyll
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }

branch settle(amount: Int) {
  commit ~> Balance(t+1) = Balance(t) - amount  // ● #01 verified (750)
  overdraw ~> Balance(t+1) = Balance(t) - 1050 // ✕ [veylc] NonNeg violated: got -50
}`,
  dag: `[TimelineDagPanel · trace-sidebar.svg]
  t=00 (1000) ───▶ t=04 [NonNeg Plane]
                      ├──(63.43°)──▶ #01 commit ~> (750)   [● VERIFIED 0x9f2a..c41e]
                      └──(-63.43°)─▶ #03 overdraw ~> (-50) [✕ PRUNED]

DAP Controls: ◀ stepBack (t-1) | ◀◀ reverseContinue | ▶ stepOver`,
  proof: `[ProofInspectorPanel · loom-sidebar.svg]
  Package:    @veyll/ledger@1.4.2 (weave)
  SMT Solver: Z3-Temporal 4.13 · Unsat Core: 0
  Receipt:    META/proofs.json · blake3:0x9f2a..c41e
  TLog Entry: #48192 · Ed25519 + OIDC Verified ●`,
};
