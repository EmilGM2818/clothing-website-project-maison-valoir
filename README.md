# Maison Valoir — Premium Clothing Storefront

A concept luxury-fashion website built with plain HTML, CSS and JavaScript (no build step, no dependencies).

## Run it

Open `index.html` directly in a browser, or serve the folder locally:

```bash
npx serve .
# or
python -m http.server 8000
```

## Structure

```
index.html          Markup for all sections + overlays
css/styles.css      Design tokens, layout, components, responsive rules
js/main.js          Product catalogue, cart, wishlist, search, quick view, slider
assets/img/         Photography (sourced from Unsplash)
```

## What's included

- **Hero carousel** — 3 editorial slides with auto-advance, pause on hover/focus, swipe, keyboard-accessible controls, reduced-motion support
- **The Edits** — three editorial cards that deep-link into filtered collection views
- **Collection** — 12 products rendered from a JS data array; filter by All / Women / Men / Accessories / Saved
- **Quick view modal** — colour & size selection, size validation, size guide, accordion details
- **Bag drawer** — quantity controls, remove, subtotal, free-shipping progress meter; persisted in `localStorage`
- **Wishlist** — heart any piece; persisted in `localStorage`; view via the header heart or the "Saved" filter
- **Search panel** — live multi-word search across names, categories, colours and descriptions
- **Editorial sections** — marquee, atelier story with stats, testimonial carousel, newsletter with validation
- **Responsive** — mobile menu drawer, 2-column product grid on phones, bottom-sheet quick view

## Customising

- **Brand colours & type** — edit the custom properties at the top of `css/styles.css` (`:root`)
- **Products** — edit the `PRODUCTS` array in `js/main.js` (`id`, `name`, `category`, `price`, `badge`, `colors`, `sizes`, `desc`, `care`)
- **Free-shipping threshold** — `FREE_SHIPPING` in `js/main.js`

## Notes

- Checkout is intentionally not connected (a concept storefront); footer legal/social links marked `data-demo` show a toast instead of navigating.
- Cart and wishlist live in the browser's `localStorage` only.
- Fonts (Cormorant Garamond + Jost) load from Google Fonts with system fallbacks.
- Photography is from [Unsplash](https://unsplash.com) under the Unsplash License.
