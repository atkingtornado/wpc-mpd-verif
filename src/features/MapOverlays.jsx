/**
 * @file The geographic boundary and major-road overlays as declarative
 * react-map-gl layers, plus the hook that owns (and persists) which of them
 * are shown. wpc-wssi adds the same layers imperatively; here react-map-gl's
 * Source/Layer components do the add/remove bookkeeping, and every layer
 * passes TOP_BASEMAP_LAYER_ID as its `beforeId` so it lands above the product
 * data (which anchors beneath DATA_ANCHOR_LAYER_ID) and below the city labels.
 *
 * The roads mount before the boundaries so they draw beneath them: they are
 * the denser, less important reference of the two, and a state border crossed
 * by an interstate should read as continuous.
 */

import { useEffect, useState } from 'react'
import { Source, Layer } from 'react-map-gl/maplibre'

import { BOUNDARY_LAYERS, BOUNDARY_TILES_ROOT, DEFAULT_SHOWN_OVERLAYS, boundaryPaint } from '../constants/boundaryLayers'
import { TOP_BASEMAP_LAYER_ID } from '../constants/mapStyles'
import {
  ROAD_ATTRIBUTION,
  ROAD_CLASSES,
  ROAD_OVERLAY_ID,
  ROAD_SOURCE_ID,
  ROAD_SOURCE_LAYER,
  ROAD_TILE_MAXZOOM,
  ROAD_TILE_URL,
  roadFilter,
  roadPaint,
} from '../constants/roadLayers'

/** localStorage key for the overlay toggles, so a visitor's choices stick across visits */
const OVERLAYS_STORAGE_KEY = 'mpd-verif-map-overlays'

/** Narrows a persisted overlay-toggle record to its boolean entries */
const loadShownOverlays = () => {
  try {
    const raw = localStorage.getItem(OVERLAYS_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    return Object.fromEntries(Object.entries(parsed).filter(([, on]) => typeof on === 'boolean'))
  } catch {
    return {}
  }
}

/**
 * Which overlays are on, keyed by BOUNDARY_LAYERS id plus ROAD_OVERLAY_ID.
 * DEFAULT_SHOWN_OVERLAYS supplies the defaults, with the persisted choices
 * layered on top; every change is written back.
 *
 * @returns {[Object.<string, boolean>, function]} state and setter, like useState
 */
export const useShownOverlays = () => {
  const [shownOverlays, setShownOverlays] = useState(() => ({ ...DEFAULT_SHOWN_OVERLAYS, ...loadShownOverlays() }))
  useEffect(() => {
    try {
      localStorage.setItem(OVERLAYS_STORAGE_KEY, JSON.stringify(shownOverlays))
    } catch { /* storage unavailable */ }
  }, [shownOverlays])
  return [shownOverlays, setShownOverlays]
}

/** One boundary dataset: its vector source plus a casing and a core line. */
const BoundaryOverlay = ({ boundary }) => {
  const paint = boundaryPaint(boundary)
  const common = {
    type: 'line',
    'source-layer': boundary.sourceLayer,
    minzoom: boundary.minzoom ?? 0,
    layout: { 'line-join': 'round' },
    beforeId: TOP_BASEMAP_LAYER_ID,
  }
  return (
    <Source
      id={`${boundary.id}-source`}
      type="vector"
      tiles={[`${BOUNDARY_TILES_ROOT}/${boundary.path}/{z}/{x}/{y}.pbf`]}
      minzoom={0}
      maxzoom={7}
    >
      <Layer
        {...common}
        id={`${boundary.id}-casing`}
        paint={{
          'line-color': paint.casing.color,
          'line-width': paint.casing.width,
          'line-opacity': paint.casing.opacity,
        }}
      />
      <Layer
        {...common}
        id={boundary.id}
        paint={{
          'line-color': paint.core.color,
          'line-width': paint.core.width,
          'line-opacity': paint.core.opacity,
        }}
      />
    </Source>
  )
}

/** The major-roads overlay: one source, a casing and a core per road class. */
const RoadOverlay = () => (
  <Source
    id={ROAD_SOURCE_ID}
    type="vector"
    tiles={[ROAD_TILE_URL]}
    minzoom={0}
    maxzoom={ROAD_TILE_MAXZOOM}
    attribution={ROAD_ATTRIBUTION}
  >
    {ROAD_CLASSES.map((road) => {
      const paint = roadPaint(road)
      const common = {
        type: 'line',
        'source-layer': ROAD_SOURCE_LAYER,
        filter: roadFilter(road),
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        beforeId: TOP_BASEMAP_LAYER_ID,
      }
      return [
        <Layer
          key={`${road.id}-casing`}
          {...common}
          id={`${road.id}-casing`}
          paint={{ 'line-color': paint.casing.color, 'line-width': paint.casing.width }}
        />,
        <Layer
          key={road.id}
          {...common}
          id={road.id}
          paint={{ 'line-color': paint.core.color, 'line-width': paint.core.width }}
        />,
      ]
    })}
  </Source>
)

/**
 * Every overlay whose toggle is on. Render inside a react-map-gl <Map>.
 *
 * @component
 * @param {Object} props
 * @param {Object.<string, boolean>} props.shownOverlays - Overlay toggles (see useShownOverlays)
 */
export const MapOverlays = ({ shownOverlays }) => (
  <>
    {shownOverlays[ROAD_OVERLAY_ID] && <RoadOverlay />}
    {BOUNDARY_LAYERS.filter((b) => shownOverlays[b.id]).map((boundary) => (
      <BoundaryOverlay key={boundary.id} boundary={boundary} />
    ))}
  </>
)
