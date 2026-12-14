import { useState, useEffect } from 'react'
import Map, {Source, Layer, useMap, MapProvider, FullscreenControl, useControl} from 'react-map-gl/maplibre';
import LegendControl from 'mapboxgl-legend';
import { setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

import layerConf from './layerConf';
import { detailedLightStyle, DATA_ANCHOR_LAYER_ID } from '../constants/mapStyles';
import { BOUNDARY_LAYERS } from '../constants/boundaryLayers';
import { ROAD_OVERLAY_ID } from '../constants/roadLayers';
import { CollapsibleAttribution } from './CollapsibleAttribution';
import { LayerMenu } from './LayerMenu';
import { MapOverlays } from './MapOverlays';

import 'maplibre-gl/dist/maplibre-gl.css';
import 'mapboxgl-legend/dist/style.css';
import '../index.css';

// maplibre 6 is ESM-only and no longer inlines its worker, so point it at the
// emitted worker chunk before any map is created (same as wpc-wssi).
setWorkerUrl(maplibreWorkerUrl);

/**
 * All data layer IDs (the boundary / road overlays are the shared layers menu's,
 * not the legend's)
 * @type {string[]}
 */
const layerIDs = Object.keys(layerConf)

/**
 * Overlay ids accepted in a share link's `overlay=` parameter: the layers
 * menu's own ids, plus the ids this app used for its former in-legend
 * overlays so links shared before the switch keep working.
 * @type {Object.<string, string>}
 */
const SHARE_OVERLAY_IDS = Object.fromEntries([
	...BOUNDARY_LAYERS.map((b) => [b.id, b.id]),
	[ROAD_OVERLAY_ID, ROAD_OVERLAY_ID],
	['cwa_bounds', 'cwa-bounds'],
	['rfc_bounds', 'rfc-bounds'],
	['county_bounds', 'county-bounds'],
	['FEMA_regions', 'fema-regions'],
])

/**
 * Configuration object for the map legend
 * @type {Object.<string, boolean|{collapsed: boolean}>}
 */
let layersObj = {}
// Colors only: mapboxgl-legend v2 also renders line-width entries by default
const LEGEND_ATTRIBUTES = ['line-color', 'fill-color', 'circle-color']
layerIDs.forEach((productID) => {
	// Default to collapsed in legend
	layersObj[productID] = {
		attributes: LEGEND_ATTRIBUTES,
		collapsed: productID === 'FLW' || productID === 'FFW' || productID === 'StageIV'
	}
})

/**
 * Legend control instance for the map
 * @type {LegendControl}
 */
const legend = new LegendControl({
      layers: layersObj,
      toggler: true,
      onToggle: (id, vis) => {console.log(id, vis)}
  });

/**
 * MapDisplay component that renders the interactive map with various data layers
 * 
 * @component
 * @param {Object} props - Component props
 * @param {string} props.dataURL - Base URL for data sources
 * @param {Object|null} props.geojsonData - GeoJSON data for various layers
 * @param {Object} props.queryStringObj - Query string parameters parsed as an object
 * @param {boolean} props.loadFromQueryString - Flag to indicate if map should load settings from query string
 * @param {Function} props.setLoadFromQueryString - Function to update loadFromQueryString state
 * @param {boolean} props.uIIsHidden - Flag to indicate if UI elements should be hidden
 * @param {Object.<string, boolean>} props.shownOverlays - Boundary / road overlay toggles (see MapOverlays)
 * @param {Function} props.setShownOverlays - Setter for shownOverlays
 * @param {number} props.mapTop - Viewport y where the map starts (just below the navbar and banners)
 * @returns {JSX.Element} Rendered component
 */
const MapDisplay = (props) => {
	
	/**
	 * State for map view (longitude, latitude, zoom)
	 */
	const [viewState, setViewState] = useState({
		longitude: -98.4,
		latitude: 39.5,
		zoom: 3
	});

	const { map } = useMap();

	/**
	 * Effect to center the map on MPD coordinates when geojsonData changes
	 */
	useEffect(() => {
		if(props.geojsonData !==  null) {
			try{
				let coordsArr = props.geojsonData['MPD'].features[0].geometry.coordinates
				let coordMean = coordsArr.reduce((acc, cur) => {
				    cur.forEach((e, i) => acc[i] = acc[i] ? acc[i] + e : e);
				    return acc;
				}, []).map(e => e / coordsArr.length);
				map.flyTo({center: coordMean, zoom:5});
				// setViewState({longitude:coordMean[0], latitude:coordMean[1], zoom:6})
			} catch (err) {
				console.log(err)
			}
		}
	},[props.geojsonData])

	/**
	 * Handle map initialization and apply settings from query string if needed
	 * 
	 * @param {Object} e - Map load event
	 */
	const handleMapUpdate = (e) => {
		if(props.loadFromQueryString) {
			if ('overlay' in props.queryStringObj) {
				let overlays = props.queryStringObj['overlay']
				if (!Array.isArray(overlays)) {
					overlays = [overlays]
				}
				const menuOverlays = {}
				overlays.forEach((overlayID) => {
					if (overlayID in SHARE_OVERLAY_IDS) {
						// A layers-menu overlay (current or legacy id): flip its toggle
						menuOverlays[SHARE_OVERLAY_IDS[overlayID]] = true
					} else if (map.getLayer(overlayID)) {
						// A data layer toggled in the legend
						map.getMap().setLayoutProperty(overlayID, 'visibility', 'visible');
					}
				})
				if (Object.keys(menuOverlays).length) {
					props.setShownOverlays((prev) => ({ ...prev, ...menuOverlays }))
				}
			}
			props.setLoadFromQueryString(false)
		}
	}


	// --map-top lets index.css size the legend against the map's own height
	return (
		<div className='fixed bottom-0 left-0 right-0' style={{ top: props.mapTop, '--map-top': `${props.mapTop}px` }}>
			<Map
		      {...viewState}
		      id="map"
		      onMove={evt => setViewState(evt.viewState)}
		      onLoad={handleMapUpdate}
		      style={{width: '100%', height: '100%'}}
		      mapStyle={detailedLightStyle}
		      attributionControl={false}
		    >
		    <CollapsibleAttribution />
		    {props.uIIsHidden ? 
		    	null
		    :
		    	<LegendControlElement legend={legend}/>
		    }
		    <MapOverlays shownOverlays={props.shownOverlays} />

		    	{props.geojsonData !== null ? 
			    	<>
			    		{Object.keys(props.geojsonData).map((key) => {
				    		let layerData = props.geojsonData[key]
				    		return (
				    			<Source key={key} id={key} type="geojson" data={layerData}>
                    <Layer source {...layerConf[key]} metadata={{legend: {name: key, labels:{other:false}}}} beforeId={DATA_ANCHOR_LAYER_ID}/>
                  </Source>
				    		)
			    		})}
			    	</>
		    	:
		    		null
		    	}
		    	                

		    </Map>
		    {/* Floating layers button at the map's top-left (the UI-visibility toggle
		        sits beneath it, see App); hidden with the rest of the UI */}
		    {!props.uIIsHidden && (
		    	<LayerMenu shownOverlays={props.shownOverlays} setShownOverlays={props.setShownOverlays} side="left" />
		    )}
		</div>
	)
}

/**
 * Component that adds a legend control to the map
 * 
 * @component
 * @param {Object} props - Component props
 * @param {LegendControl} props.legend - Legend control instance to add to the map
 * @returns {null} This component doesn't render any visible elements
 */
const LegendControlElement = (props) => {

    useControl(() => props.legend, { position: 'bottom-left' });

    return null
}


export default MapDisplay