Sources for the homepage flight and the site-wide look (December 2026).
- world.js: the seven live 3D places (three.js). Bundle with esbuild (build.sh) to assets/3d/world.js.
- page.py: writes index.html. Prices are read from the package pages. Run it after changing package prices, then fix.py and chrome.py.
- chrome.py: the shared header and footer on every page. src/: home and theme styles and scripts.
Fares on the homepage board come live from special-fares/data.json, so the daily fare update needs nothing extra.
