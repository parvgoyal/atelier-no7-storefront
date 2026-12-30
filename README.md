# ATELIER NO. 7 · Featured Product
An original fictional fashion storefront concept for the Code To Couture web development assessment. The site uses plain HTML, CSS and vanilla JavaScript, with no client libraries, build step, or external requests. 

## Run
Open `index.html` directly, or serve the folder:
```sh
python3 -m http.server 8080
```
Visit http://localhost:8080. For Vercel import this repository, choose **Other** (no framework), leave build command blank and output directory unspecified (root). GitHub Pages can also serve the root of main.

## Interaction and code
- **Colour:** three original product photos; swatches and thumbnail buttons stay synchronized.
- **Size & stock:** a variant inventory map associates stock counts with each colour and size. Sold-out buttons are still selectable to explain availability, but cannot be added. Switching colour keeps the selected size and recomputes its availability.
- **Cart:** a single state object tracks SKU quantities; add updates the header count, inventory and subtotal. Removing a unit restores its availability. There is no checkout; refreshing resets this intentionally client-side demo.
- **Recommendations:** three semantic product cards; CSS grid on desktop, native horizontal snap-scrolling with vanilla JavaScript previous/next controls and keyboard arrows on mobile.
- **Accessibility:** native radio inputs and fieldsets, visible focus, descriptive product alt text, live stock/cart feedback, a native dialog with Escape support, reduced-motion preference.
- **Responsive layout:** flexible grid, fluid type sizes, breakpoints for tablet and mobile; WebP product photos are bundled and lazy-loaded below the fold.

`index.html`: semantic page structure. `styles.css`: design tokens, layout, breakpoints and states. `app.js`: catalog, cart state, product rendering, handlers and carousel.

## Test checklist
1. Load Sand: L sold out; add button requires a size.
2. Select M, then change to Charcoal: new photo and stock; M becomes sold out; add disabled.
3. Select Charcoal L and add: bag shows 1, correct variant and ₹7,490.
4. Select Olive XS (only 1 left), add: bag shows 2, Olive XS sold out. Removing it restores stock.
5. Open/close bag, test keyboard controls, change viewport to 390px and use carousel controls.
6. Try 320px, 390px, 768px, 1024px and 1440px. No horizontal page overflow should occur (only the recommendation strip scrolls on small screens).
7. Verify in current Chrome and Firefox or Safari. 
Optional browser regression script: install Playwright in a development environment (it is not a site dependency); set `CHROMIUM_PATH` to the Chromium binary and run `node tests/browser-test.cjs` from any location. 

## Decisions and next steps
I separated variant inventory from the HTML to keep rendering deterministic. Native scrolling and semantic controls avoid heavy dependencies. With more time: real Shopify Liquid sections and JSON templates, Storefront API integration, persisted carts, server-authoritative stock, and broader accessibility/cross-browser regression coverage.

## Asset provenance and assistance
All six product images are original AI-generated fictional catalog illustrations, cropped from a generated contact sheet and exported to compressed WebP; no external fashion brand photos or trademarks. ATELIER NO. 7 is a fictional assessment concept. ChatGPT assisted in the implementation, design and testing; the applicant should review and explain the implementation in their own words.
