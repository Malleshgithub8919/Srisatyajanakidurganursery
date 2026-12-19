# SEO Implementation Audit

## Implemented

- Route-specific titles, descriptions, canonical URLs, Open Graph and Twitter metadata.
- Pre-rendered HTML for all 50 public routes (static pages, plant details and gardening articles), so page content and social metadata are present in the initial response.
- GardenStore JSON-LD using the business details already configured in `src/config/business.js`; breadcrumb data on nested routes and BlogPosting data for articles.
- Build-generated `sitemap.xml` and `robots.txt`.
- 134 WebP image derivatives generated from the existing raster images. Images use descriptive existing alt text, async decoding and lazy loading, with eager/high-priority loading for lead images. Original source files remain unchanged.
- Optional Google Search Console verification and GA4 page-view integration through environment variables.
- Semantic main content and a home-page H1; existing header/footer navigation and page links provide internal discovery.
- Existing Apache SPA fallback retained and taught to serve generated route-folder `index.html` files without a redirect. Prerendered route folders provide static HTML while the fallback continues to support client-side routes.
- Automated build audit checks route files, unique titles/descriptions, one H1 per route, internal route links, image alt attributes and WebP assets.

## Verification

- `npm run build` — passed; generated 50 prerendered routes and passed the SEO audit.
- `npm audit --omit=dev` — passed with 0 production dependency vulnerabilities. React Router was updated to the patched v7 line.
- `VITE_SITE_URL=https://seo-validation.example` — temporary reserved test origin confirmed canonical tags, a 50-URL sitemap and the robots sitemap directive. Generated output was then restored to the unconfigured state.
- Image derivatives: 134 WebP files, approximately 16.89 MB total (source PNG/JPEG files were approximately 141.68 MB).

## Owner input required before publishing

1. Set `VITE_SITE_URL` to the verified public HTTPS origin. Without it, the built sitemap intentionally has no URL entries, built HTML has no absolute canonical URL, and `robots.txt` does not advertise a sitemap. Browser-rendered pages use the active origin for canonicals.
2. Set `VITE_GOOGLE_SITE_VERIFICATION` to the Search Console verification token.
3. Set `VITE_GA4_MEASUREMENT_ID` to the GA4 ID (`G-...`) if analytics is wanted.
4. Confirm the configured address and phone numbers in `src/config/business.js`; they were present in the project already and were not independently verified. Confirm the preferred place-name spelling (`Kadiam` or `Kadiyam`) and that the catalogue and photos represent current inventory and the business.

No opening hours, coordinates, ratings, reviews, prices or delivery claims were added to structured data because verified values were not supplied.
