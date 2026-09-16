/**
 * @file Origins of the external hosts the map fetches from, routed through the
 * dev server's proxy while running locally (the same pattern as wpc-urrd and
 * wpc-wssi).
 *
 * www.wpc.ncep.noaa.gov serves the basemap vector tiles and the boundary/road
 * overlay tiles, and sends no `Access-Control-Allow-Origin` header — so a
 * browser can only load them when the page is same-origin with that host.
 * That holds in production (the app deploys under wpc.ncep.noaa.gov) but never
 * on localhost, where the requests fail CORS and the map comes up blank.
 *
 * On localhost these resolve to same-origin `/proxy/...` paths that the Vite
 * dev/preview server forwards upstream (see the proxy config in
 * vite.config.js); everywhere else they resolve to the real origins and no
 * proxy is involved.
 */

/**
 * Same-origin dev-server prefix on localhost, the real origin elsewhere.
 *
 * The localhost value is fully qualified rather than a root-relative
 * "/proxy/..." path: maplibre loads vector tiles from a worker spawned off a
 * blob: URL, and a relative URL has no resolvable base there — every tile
 * request fails with "Failed to construct 'Request': Failed to parse URL".
 * Qualifying it against the page's own origin keeps the request same-origin
 * either way.
 *
 * @param {string} proxyPath
 * @param {string} origin
 * @returns {string}
 */
const viaDevProxy = (proxyPath, origin) => {
  const { hostname } = window.location
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'
  return isLocal ? `${window.location.origin}${proxyPath}` : origin
}

/** Basemap vector tiles and the geographic boundary / road overlay tiles. */
export const WPC_ORIGIN = viaDevProxy('/proxy/wpc', 'https://www.wpc.ncep.noaa.gov')

/**
 * Font glyphs for the basemap's city labels. This host does send permissive
 * CORS headers, so it only needs the proxy so that every map request in dev
 * goes through one same-origin path.
 */
export const MAPTILER_ORIGIN = viaDevProxy('/proxy/maptiler', 'https://api.maptiler.com')
