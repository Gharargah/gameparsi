# Fonts / فونت‌ها

`src/templates/layout.js` preloads two variable font files from this folder:

| File | Family | Usage |
|------|--------|-------|
| `Vazirmatn-variable.woff2` | Vazirmatn | Persian (RTL) UI |
| `Inter-variable.woff2` | Inter | English (LTR) UI |

**Both binaries are committed to this repository** — Vazirmatn v33.003
(`Vazirmatn[wght].woff2`) and Inter Variable (`InterVariable.woff2`), so a
fresh clone deploys with the real fonts and the preload links do not 404.
They are ~109 KB and ~344 KB. If they are ever removed, the UI falls back to
`Tahoma`, `Arial`, `system-ui` (see `--font` in `src/templates/layout.js`).

## Download / دانلود

- **Vazirmatn** — <https://github.com/rastikerdar/vazirmatn/releases>
  → download the latest release, unzip, take `Vazirmatn[wght].woff2` (or
  `Vazirmatn-Variable.woff2`) and save it here as `Vazirmatn-variable.woff2`.

- **Inter** — <https://github.com/rsms/inter/releases>
  → download the latest release, unzip, take `InterVariable.woff2` and save it
  here as `Inter-variable.woff2`.

Both are licensed under the SIL Open Font License 1.1 (OFL).

## Refresh / بازآوری

Only needed when upgrading the font versions — the committed files already
work as-is:

```bash
# from the repository root
curl -L -o public/fonts/Vazirmatn-variable.woff2 <url-of-Vazirmatn-variable-woff2>
curl -L -o public/fonts/Inter-variable.woff2    <url-of-InterVariable-woff2>

ls -l public/fonts/*.woff2   # expect two non-empty files
```

Then `npm run deploy`. `wrangler.toml` serves `public/` as static assets, so no
extra configuration is needed — the fonts are served at `/fonts/*.woff2`.

> Deploy checklist item: **both `.woff2` files must exist here before deploying**
> (they are committed, so a normal clone already satisfies this) otherwise the
> preload links 404 and the UI uses the fallback font stack.
