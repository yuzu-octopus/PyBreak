# References

## Python Jail Escape

- [Python Jail Escape Wiki](https://esolangs.org/wiki/Python_jail_escape) — community-maintained catalog of escape techniques
- [HackTricks — Python Sandbox Escape](https://hacktricks.wiki/en/generic-methodologies-and-resources/python/) — comprehensive guide to sandbox escape techniques
- [CTF Wiki — Python Sandbox Escape](https://ctf-wiki.mahaloz.re/pwn/linux/sandbox/python-sandbox-escape/) — CTF-focused sandbox escape reference

## Gadget Chain Research

- [Typhon — Python jail payload generator](https://github.com/mrphoenix2504/typhon) — the original Typhon-style gadget chain resolver that inspired this finder
- [HackTricks — Bypass Python Sandboxes](https://hacktricks.wiki/en/generic-methodologies-and-resources/python/bypass-python-sandboxes/) — detailed subclass chain walkthroughs
- [Shirajuki Pyjail Cheatsheet](https://shirajuki.js.org/blog/pyjail-cheatsheet/) — modern comprehensive cheatsheet covering audit hook bypass, stable payloads, every shell method, f-string/codec escapes, and CTF solutions
- [Python Jail Escape Cheat Sheet](https://hackmd.io/@k4l1l4/python-jail) — community cheat sheet for quick reference

## Python Reference

- [Python Built-in Functions](https://docs.python.org/3/library/functions.html) — official documentation for all built-in functions
- [Python Execution Model](https://docs.python.org/3/reference/executionmodel.html) — how Python namespaces and `__builtins__` work
- [Python Data Model](https://docs.python.org/3/reference/datamodel.html) — `__class__`, `__mro__`, `__subclasses__`, `__globals__` and other dunder attributes
- [Python exec and eval](https://docs.python.org/3/library/functions.html#exec) — official docs for the `exec()` and `eval()` functions

## Related CTF Tools

- [Hyuga](https://github.com/ThunderGunExpress/Hyuga) — generic jinja/php/python SSTI payload generator
- [Pwntools](https://github.com/Gallopsled/pwntools) — CTF exploitation framework with Python jail utilities
- [Pickora](https://github.com/splitline/Pickora) — Python pickle opcode compiler for pickle-based jail escapes
- [RSAWebTool](https://github.com/yuzu-octopus/RSAWebTool) — browser-based RSA attack toolkit using SageMath (sister project)
