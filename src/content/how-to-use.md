# How to Use

## Quick Start

PyBreak generates Python jailbreak payloads for restricted environments. Get started in 3 steps:

1. **Enter your code** — Type what you want to execute, e.g., `open('/flag.txt').read()` or `__import__('os').system('id')`
2. **Set constraints** — Toggle limitations matching your jail (no spaces, no quotes, etc.)
3. **Generate** — Press **Generate** or **Cmd+Enter** / **Ctrl+Enter**

Results appear sorted by length (shortest first). Hover over any payload card and click **Copy** to use it.

---

## Core Concepts

### Goal Type

Choose what you're trying to accomplish:

- **Execute Command** — Run arbitrary Python code (most common)
- **Read File** — Auto-generates `open('/path').read()` from a file path
- **Read Env Var** — Auto-generates `os.environ['NAME']` from a variable name

For Read File and Read Env Var, enter the target in the dedicated field below the code editor.

### Execution Context

Controls how generated payloads are wrapped:

- **exec** — Wraps in `exec(...)` for full statement support. Use when your injection point allows statements.
- **eval** — Produces expressions only (no assignments, loops, etc.). Use when code is passed to `eval()`.
- **bare** — No wrapper added. Use when you need full control over the output.

Encoders like Base64 and Hex respect this setting automatically.

### Constraints

Toggle these to match your jail's restrictions. Each limitation activates specific bypass techniques:

| Constraint | Triggers |
|------------|----------|
| **No Spaces** | Tab replacement, bracket formatting |
| **No Quotes** | `chr()` join, attribute name construction |
| **No Brackets** | Decorator call syntax bypass |
| **No Dots** | Bracket notation access (`getattr`-style) |
| **No Letters** | Unicode escapes, octal encoding |
| **No Digits** | Boolean arithmetic, `True+True` math |

**Advanced filters:** Keyword Blacklist (`__builtins__`), Max Length, Banned Regex, Allowed Chars.

---

## Generator Categories

PyBreak has 5 generator types, each optimized for different scenarios:

| Category | Purpose | When it matters |
|----------|---------|-----------------|
| **Encoding** | Base64, Hex, Octal, Unicode escapes | Basic evasion of simple filters |
| **Bypass** | Character-level transforms (tab replace, chr join) | Single restriction like "no spaces" or "no quotes" |
| **Composite** | Multi-technique combinations | Combined restrictions like "no spaces + no quotes" |
| **Advanced** | Decorator syntax, walrus operator AST tricks | Edge-case parser-level restrictions |
| **Finder** | Typhon-style recursive gadget resolver | Builtins are blocked and you need ROP-like chains |

Toggle categories in the sidebar. At least one must remain active.

---

## Advanced Configuration

### Presets

Quick-start chips for common jail profiles:

- **No Restrictions** — All generators enabled, no limits
- **No Builtins** — Blocks `__builtins__` keyword access
- **Strict** — No spaces/quotes/brackets/dots, max 140 chars
- **Eval-Only** — No spaces or brackets, blocks `import`
- **Read File** — Optimized for file-reading payloads

The active preset highlights automatically when your settings match.

### Typhon Import

Paste Typhon-style jail syntax directly in the Advanced accordion:

```python
banned_chr=["'", '"', ".", "exec"], max_length=160
```

Click **Apply from Input** to parse. Supported field mapping:

| Typhon field | Maps to | Example |
|--------------|---------|---------|
| `max_length` | Max Length | `max_length=160` |
| `banned_chr` | Keyword Blacklist | `banned_chr=["exec", "eval"]` |
| `banned_re` | Banned Regex | `banned_re=r"__.*__"` |
| `local_scope` | Custom | `local_scope="builtins only"` |

### Finder Settings

The gadget chain finder uses multi-strategy resolution (DirectRCE → env manip → interactive → recursive resolver). Configure in the sidebar:

- **Depth** (1–10) — How deep to recurse dependency chains. Deeper = more results, slower.
- **Max Results** (1–50) — Limit total payloads returned across all strategies.
- **Python Version** (3.9–3.13) — Subclass walk indices are version-specific. Match your target.

Direct techniques run first and produce the shortest payloads when available. The recursive resolver activates when direct approaches are blocked.

---

## Results & Log

Each payload card shows:

- **Technique name** — Identifies the bypass/encoding used
- **Length badge** — Character count (green < 50, yellow < 200, red ≥ 500)
- **Category dot** — Color-coded by generator type

The collapsible **Generator Log** shows status per technique:

- `✓ ok` — Produced valid output
- `⊘ skipped` — Disabled or incompatible with constraints
- `✕ error` — Exception occurred (rare, doesn't block other generators)

Use the log to debug why certain techniques aren't producing results for your configuration.
