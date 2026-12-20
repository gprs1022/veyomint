# Vendored agent rule sources

Shallow clones used by Cursor rules and skills in this repo. Refresh after upstream changes:

```bash
git -C vendor/ponytail pull --ff-only
git -C vendor/unslop pull --ff-only
```

| Path | Upstream | License | Role |
|------|----------|---------|------|
| `ponytail/` | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | MIT | Minimal-diff, lazy-senior-dev coding discipline |
| `unslop/` | [heydamir/unslop](https://github.com/heydamir/unslop) | CC BY 4.0 | UI anti-slop skill (Damir Sokolovsky) |

Project wiring:

- `.cursor/rules/ponytail.mdc` — synced from `vendor/ponytail/.cursor/rules/ponytail.mdc`
- `.cursor/skills/ponytail*` — junctions to `vendor/ponytail/skills/*` (Cursor `/ponytail`, `/ponytail-review`, …)
- `.cursor/skills/unslop` — junction to `vendor/unslop/skills/unslop` (Cursor `/unslop`)
- `.agents/skills/unslop` — same junction (for docs; Cursor only reads `.cursor/skills/`)

After adding or changing skill junctions: **Reload Window** and start a **new Agent chat**, then type `/` in the prompt box.

Veyomint-specific stack rules (`AGENTS.md`, `.agents/rules/`, `docs/07`) take precedence over ponytail when they require more validation, security, or structure.