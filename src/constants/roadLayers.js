/**
 * @file The "Major Roads" map overlay — interstates and the other principal
 * arterials, drawn above the product data so it can be read against the road
 * network. Ported from wpc-wssi (light theme only; this app has no dark mode).
 *
 * The tiles are a tippecanoe pyramid built from the Census TIGER/Line
 * primary-roads national file (wpc-wssi/scripts/build-road-tiles.sh), hosted
 * next to the boundary overlays under /geographical_boundaries.
 * ROAD_TILE_MAXZOOM must match the maxzoom that script tiles to.
 *
 * The layers set no minzoom: what is visible far out is decided by the data —
 * the tiling script omits the non-interstate class below z6, so zooming out
 * past that thins the overlay to the interstate system on its own.
 */

import { WPC_ORIGIN } from './externalOrigins'

/** Toggle id — the key this overlay uses in the shown-overlays record */
export const ROAD_OVERLAY_ID = 'major-roads'
export const ROAD_OVERLAY_LABEL = 'Major Roads'
export const ROAD_OVERLAY_TOOLTIP = 'Interstates and other primary highways'

export const ROAD_SOURCE_ID = 'major-roads-source'
export const ROAD_TILE_URL = `${WPC_ORIGIN}/geographical_boundaries/major_roads/{z}/{x}/{y}.pbf`
/** Vector layer id inside the tiles (see the pyramid's metadata.json) */
export const ROAD_SOURCE_LAYER = 'major_roads'
/** Deepest zoom the pyramid holds; maplibre overzooms past it. */
export const ROAD_TILE_MAXZOOM = 9

/** Light core inside a dark casing, so the ribbon reads over the basemap and every color in the data ramp. */
const ROAD_CORE_COLOR = '#ffffff'
const ROAD_CASING_COLOR = '#3a3733'

/**
 * Builds a `line-width` zoom ramp from [zoom, width] stops
 * @param {[number, number][]} stops
 */
const widthRamp = (stops) => ['interpolate', ['linear'], ['zoom'], ...stops.flat()]

/**
 * The two road classes, listed bottom-up: the thinner non-interstate highways
 * draw first so interstates sit on top of them at junctions. The casing runs
 * wider than the core by enough that at least half a pixel of it survives on
 * each side; both ramps carry a z0 stop so the lines keep thinning as the map
 * zooms out.
 */
export const ROAD_CLASSES = [
  {
    id: 'major-roads-highway',
    featureClass: 'highway',
    core: [[0, 0.35], [6, 0.45], [10, 0.95], [14, 1.8]],
    casing: [[0, 1.35], [6, 1.45], [10, 2.0], [14, 3.1]],
  },
  {
    id: 'major-roads-interstate',
    featureClass: 'interstate',
    core: [[0, 0.4], [4, 0.6], [8, 1.3], [12, 2.4]],
    casing: [[0, 1.4], [4, 1.6], [8, 2.4], [12, 3.9]],
  },
]

/** Paint for one class's casing / core */
export const roadPaint = (road) => ({
  casing: { color: ROAD_CASING_COLOR, width: widthRamp(road.casing) },
  core: { color: ROAD_CORE_COLOR, width: widthRamp(road.core) },
})

/** Filter selecting one class's features out of the shared source layer */
export const roadFilter = (road) => ['==', ['get', 'class'], road.featureClass]

export const ROAD_ATTRIBUTION =
  'Roads: <a href="https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html" target="_blank">US Census TIGER/Line</a>'
