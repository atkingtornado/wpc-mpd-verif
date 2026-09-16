/**
 * @file Geographic boundary overlay definitions, ported from wpc-wssi / wpc-urrd.
 * The overlays (https://www.wpc.ncep.noaa.gov/geographical_boundaries/) are
 * served as tippecanoe-generated vector tile pyramids (pbf, zoom 0-7; maplibre
 * overzooms past 7) and drawn above the product data.
 *
 * Like the road overlay (see ./roadLayers) each boundary draws as a casing plus
 * a core rather than a single flat line: a near-black core inside a near-white
 * halo carries its own contrast, so the line reads over the basemap and over
 * the data's colors without knowing what is underneath.
 */

import { WPC_ORIGIN } from './externalOrigins'

export const BOUNDARY_TILES_ROOT = `${WPC_ORIGIN}/geographical_boundaries`

/** The boundary line itself: near-black, so it reads as an authoritative line. */
const BOUNDARY_CORE_COLOR = '#1c1c1c'

/**
 * The casing under it: a near-white halo. Deliberately the inverse of the
 * roads' light-core-on-dark-casing, so with both overlays on, borders and
 * highways stay tellable apart at a glance.
 */
const BOUNDARY_CASING_COLOR = '#f7f7f5'

/**
 * How much wider the casing runs than its core — enough that ~0.9px of halo
 * survives on each side, below which the pair collapses into one muddy stroke.
 */
const BOUNDARY_CASING_MARGIN = 1.8

/**
 * @typedef {Object} BoundaryLayerDef
 * @property {string} id
 * @property {string} label
 * @property {string} tooltip
 * @property {string} path         Directory name under BOUNDARY_TILES_ROOT
 * @property {string} sourceLayer  Vector layer id inside the tiles (per each dataset's metadata.json)
 * @property {number} width        Core line width; the casing derives from it (see boundaryPaint)
 * @property {number} [casingMargin]  Narrower halo than BOUNDARY_CASING_MARGIN, for dense datasets
 * @property {number} [opacity]    How a boundary gets lighter (NOT a sub-pixel width, which aliases)
 * @property {number} [minzoom]    Hide the layer below this zoom
 */

/** Overlays that start toggled on (all others default off). */
export const DEFAULT_SHOWN_OVERLAYS = { 'state-bounds': true }

/**
 * One shared treatment, so weight is what tells overlapping overlays apart.
 * Listed in the order the toggle buttons appear, top to bottom.
 * @type {BoundaryLayerDef[]}
 */
export const BOUNDARY_LAYERS = [
  // The only overlay shown by default. Shoreline-clipped US Census outlines
  // (cb_2023_us_state_5m) — the basemap's admin_level-4 lines carry maritime=0
  // even over open water, so they can't be reused here.
  {
    id: 'state-bounds',
    label: 'State Borders',
    tooltip: 'State boundaries (US Census, shoreline-clipped)',
    path: 'state_bounds',
    sourceLayer: 'state_bounds',
    width: 1,
    casingMargin: 1.2,
  },
  {
    id: 'fema-regions',
    label: 'FEMA Regions',
    tooltip: 'FEMA regions',
    path: 'FEMA_regions',
    sourceLayer: 'FEMA_Regions',
    width: 2.5,
  },
  {
    id: 'cwa-bounds',
    label: 'NWS CWAs',
    tooltip: 'NWS County Warning Areas',
    path: 'cwa_bounds',
    sourceLayer: 'cwa_bounds',
    width: 1,
    casingMargin: 1,
    opacity: 0.8,
  },
  {
    id: 'rfc-bounds',
    label: 'RFCs',
    tooltip: 'River Forecast Center basins',
    path: 'rfc_bounds',
    sourceLayer: 'rfc_bounds',
    width: 2,
  },
  // Far and away the densest of these, so it reads as a hairline — through
  // opacity, at a width that still covers a whole pixel.
  {
    id: 'county-bounds',
    label: 'Counties',
    tooltip: 'County boundaries',
    path: 'county_bounds',
    sourceLayer: 'county_bounds',
    width: 1,
    casingMargin: 1,
    opacity: 0.6,
  },
]

/**
 * Casing / core paint for one boundary — one treatment, whatever is underneath.
 * @param {BoundaryLayerDef} boundary
 */
export const boundaryPaint = (boundary) => ({
  casing: {
    color: BOUNDARY_CASING_COLOR,
    width: boundary.width + (boundary.casingMargin ?? BOUNDARY_CASING_MARGIN),
    opacity: boundary.opacity ?? 1,
  },
  core: { color: BOUNDARY_CORE_COLOR, width: boundary.width, opacity: boundary.opacity ?? 1 },
})
