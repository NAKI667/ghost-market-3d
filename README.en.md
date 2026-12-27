# Ghost Market

[Türkçe](README.md)

Explore four fictional digital security accessories and assemble a kit in an offline storefront. Prices are in USD. There are no accounts, orders, payments or backend services.


![Exploded view of the Echo device](screenshot.png)

## Run

Open `index.html` in a current browser. The storefront requires no installation.

- **Spotlight** (`#A`) lets you select a product and drag it with a mouse or finger. Tab to the illustration, use the arrow keys to rotate it and press Home to reset. Layers separates the cover, core and base. Three.js renders the products with WebGL 2. Layered SVG drawings and CSS 3D provide the same controls when WebGL 2 is unavailable.
- **Collection** (`#B`) lets you open a product by name or add it with the + button.
- **Kit** (`#C`) lets you toggle items in the case or list. Adding a kit puts one of each selected item in the bag. Adjust quantities or remove items there. Press Escape to close the bag.

The default language is Turkish and the default theme is dark. Reduced motion disables transitions. The bag, kit, language and theme use local storage for the current page. If storage is blocked, selections last until the page closes or reloads. Sharing storage between local files depends on the browser.

## Standalone build and tests

Run these commands in the project directory with Node.js 22.4 or later. Package installation is only required for rebuilding.

```sh
npm ci
node build.mjs Ghost.html
node test.mjs
node test.mjs Ghost.html
node test.mjs Ghost.html --svg
```

The build creates a new file and refuses to overwrite an existing one. Tests need Edge or Chrome. Set the `BROWSER_BIN` environment variable to the browser executable if automatic detection fails.

Tests run in a temporary profile at 1280 × 800 and 360 × 800. They cover mouse input, simulated touch, keyboard focus, layers, kit selection, quantities and totals after a reload.

The included `studio.js` bundles `renderer.js` and Three.js with esbuild. Run `node build.mjs --studio` to refresh only this bundle. Both the bundle and standalone page include the Three.js MIT license. Use `--svg` to run the same tests with WebGL disabled.

## License

Code and documentation are available under the [MIT License](LICENSE). Third-party components retain their own licenses.
