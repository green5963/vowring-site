# design/ — the design system, owned by design

| File | What it is |
|---|---|
| `tokens.json` | Source of truth for colours, type, spacing, shape and motion. Edit this. |
| `tokens.css` | Generated CSS variables, imported by the site. Do not edit by hand. |
| `build-tokens.mjs` | Regenerates `tokens.css` and checks colour contrast. |
| `system.md` | The rules: what each token is for, component states, accessibility and language notes. |
| `specimen.html` | Every token and component state in both themes. Open it in a browser. |
| `pages/home/` | The home page: `README.md` is the specification, `home.html` the visual reference, `check.mjs` its check. |
| `pages/product/` | The product page, in the same three files. Its check also compares the shared rules with the home page. |

```sh
node design/build-tokens.mjs           # after editing tokens.json
node design/build-tokens.mjs --check   # fails if tokens.css is stale or a contrast pair is too low
```

Changing a value in `tokens.json` restyles the whole site; components reference the variables only.
