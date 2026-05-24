# How to Use

## 1. Enter Your Code

Type the Python code you want to execute in the code editor. For example:

`print(open('/flag.txt').read())`

`__import__('os').system('ls')`

For **Read File** or **Read Env Var** goals, enter the target separately in the goal field below the editor.

## 2. Set Goal Type

Choose what you're trying to accomplish:

- **Execute Command** — run arbitrary Python code
- **Read File** — read a file from the target system
- **Read Env Var** — read an environment variable

The target field adapts based on your goal selection. For Read File, it shows a file path input; for Read Env Var, an env var name input; for Execute Command, the target field hides.

## 3. Choose Execution Context

- **exec** — wraps payloads in `exec(...)` for full statement execution
- **eval** — returns expressions usable in `eval()` (no statements)
- **bare** — passes code through without any wrapper

Encoding generators use this to structure their output. For example, Base64 produces `exec(base64.b64decode(...))` in exec mode vs a bare expression in eval mode.

## 4. Configure Limitations

Toggle restrictions matching your jail environment:

- **No Spaces** — bans ` ` (U+0020), triggers tab-replacement bypass
- **No Quotes** — bans `'` and `"`, triggers char-code bypasses
- **No Brackets** — bans `( ) [ ] { }`, triggers decorator-based bypass
- **No Dots** — bans `.`, triggers bracket-notation bypass
- **No Letters** — bans `a-z A-Z`, triggers octal/unicode escapes
- **No Digits** — bans `0-9`, triggers non-numeric computation

Advanced filtering options:

- **Keyword Blacklist** — comma-separated blocked keywords like `__builtins__`
- **Allowed Chars** — regex pattern or character set for payload filtering
- **Banned Regex** — regex pattern to reject matching payloads
- **Max Length** — discard any payload exceeding this character count
- **Interactive** — toggle interactive-only techniques (help pager, breakpoint → pdb) — only enable if you have stdin access
- **Allow Unicode** — permit unicode characters in generated payloads (needed for NFKC fullwidth/italic bypass)
- **Custom** — free-form constraint description for your own reference

### Advanced (Typhon-Style) Input

The **Advanced (Typhon-style)** accordion lets you paste jail constraint syntax directly from Typhon:

```python
banned_chr=["'", '"', ".", "exec", "eval"], max_length=160
```

Click **Apply from Input** to parse the Typhon syntax and merge it with your existing UI settings. Supported fields:

| Typhon field | Maps to UI | Example |
|-------------|-----------|---------|
| `max_length` | Max Length | `max_length=160` |
| `banned_chr` | Keyword Blacklist | `banned_chr=["exec", "eval", "."]` |
| `banned_re` | Banned Regex | `banned_re=r"__.*__"` |
| `local_scope` | Custom | `local_scope="builtins only"` |

This is useful when you have a Typhon-style jail specification and want to avoid manually clicking every toggle.

## 5. Use Presets

Quick-start with pre-built configurations for common scenarios:

- **No Restrictions** — all generators, no limits
- **No Builtins** — block `__builtins__` keyword access
- **Strict** — no spaces, quotes, brackets, or dots, length < 140
- **Eval-Only** — no spaces or brackets, block `import`
- **Read File** — configure for file-reading payloads

The preset selector automatically highlights when your current settings match a preset.

## 6. Select Generator Categories

Toggle which generator groups participate in payload generation. At least one must remain active:

- **Encoding** — base64, hex, octal, unicode escape — wraps user code in encodings and exec/eval wrappers
- **Bypass** — character-level transforms for specific restrictions (tab replacement, char codes, bracket escape)
- **Composite** — multi-technique combinations (no-quotes + no-dots, subclass chain RCE)
- **Advanced** — decorator call syntax bypass, single-dot escape, walrus operator AST tricks
- **Finder** — Typhon-style multi-strategy solver (DirectRCE + env manip + interactive + recursive gadget resolver) with 180+ gadgets across 7 categories

## 7. Generate & Review

Press **Generate** (or **Ctrl+Enter** / **Cmd+Enter**) to run all active generators.

Results appear sorted by payload length (shortest first). Each card shows:

- **Category dot** — a colored circle indicating the generator category
- **Technique name** — identifies the bypass or encoding technique used
- **Payload text** — the generated payload, syntax-highlighted for Python
- **Character badge** — shows payload length, color-coded (green < 50, yellow < 200, orange < 500, red >= 500)

Hover over a card to reveal the **Copy** button for that payload.

## 8. Generator Log

The collapsible log panel in the output section shows which generators ran during the last generation pass:

- **✓ (ok)** — generator produced output
- **⊘ (skipped)** — generator was disabled or limitations prevented output
- **✕ (error)** — generator or finder threw an exception

Use the log to understand why certain techniques didn't produce results for your configuration.

## 9. Finder Settings

The gadget chain finder uses a **multi-strategy solver** (DirectRCE one-liners, env manipulation, interactive escapes, and recursive gadget resolver):

- **Depth** (1-10) — how deep to recurse dependency resolution for the gadget resolver strategy (deeper = more chains but slower)
- **Max Results** (1-50) — maximum chains to return in results (across all strategies)
- **Python Version** (3.9-3.13) — version-specific gadget compatibility (subclass indices vary between versions)

The DirectRCE, env manipulation, and interactive strategies run first and produce the shortest payloads when builtins are available. The gadget resolver only activates when the direct techniques are blocked by jail restrictions.
