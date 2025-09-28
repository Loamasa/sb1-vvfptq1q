# Suggested Improvement

## Add a dedicated Locations page to match the header navigation

### Why
The main navigation exposes a "Platser" link that routes to `/locations`, but there is no React Router route for that path. Users who click it land on a blank page, which hurts trust and makes the navigation feel broken.【F:src/components/Header.tsx†L19-L23】【F:src/App.tsx†L34-L44】

### How
1. Create a new `LocationsPage` component under `src/pages/LocationsPage.tsx` that highlights store/showroom details, opening hours, and a map embed or contact info.
2. Register the page in `App.tsx` by adding `<Route path="/locations" element={<LocationsPage />} />` to the `<Routes>` list.
3. Import the page in `App.tsx` and update any SEO metadata (e.g., add `<SEO>` usage inside the new page) so search engines can discover it.
4. Optionally add content teasers (e.g., featured store photos) on the Home page that link to the new `/locations` page to drive traffic.

This restores the navigation contract and provides a natural place to present physical presence information to visitors.
