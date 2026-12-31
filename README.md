# Leafday, a daily expense tracker

Plain HTML, CSS and JavaScript modules. No build step. Serve the folder with any static server, for example `npx http-server`, and open it.

| File | What it holds |
| --- | --- |
| `js/config.js` | Categories, payment methods, default budget |
| `js/store.js` | Saving and loading (account storage on claude.ai, localStorage elsewhere) |
| `js/sample.js` | The made-up starting transactions |
| `js/sample-first.js` | The first release's sample, for anyone who edited it |
| `js/plan.js` | The daily budget and fixed costs |
| `js/select.js` | All other calculations |
| `js/art.js`, `js/charts.js` | Illustrations, icons and charts |
| `js/views/` | One file per screen |
| `js/sheets.js`, `js/ui.js` | Forms, menus and shared pieces |
| `js/app.js` | Routing and button actions |

## Installable version

`docs/` is the installable site, ready for GitHub Pages (branch `main`, folder `/docs`). Open it once, add it to the home screen, and it works offline. Entries stay on that device.

After changing the app, rebuild it:

```
npm install --no-save esbuild
node build-offline.mjs ./node_modules/esbuild/lib/main.js fonts docs
```

Give an `.html` path in place of `docs` to get everything as one file.
