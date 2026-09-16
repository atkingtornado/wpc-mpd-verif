/**
 * @fileoverview Main application component for the MPD Verification tool
 * This file sets up the main application structure and state management
 */

import { useState, useEffect } from 'react'
import {MapProvider, Map, useMap} from 'react-map-gl/maplibre';
import Alert from '@mui/material/Alert';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import queryString from 'query-string';

import { NavBar } from "@atkingtornado/wpc-navbar-reactjs";

import MapDisplay from "./features/MapDisplay"
import SelectionMenu from "./features/SelectionMenu"
import ImageDisplay from "./features/ImageDisplay"
import AboutModal from "./features/AboutModal"
import { useShownOverlays } from "./features/MapOverlays"
import useFlowTop from "./features/useFlowTop"
import { WPC_ORIGIN } from "./constants/externalOrigins"

import './App.css'

const href = window.location.href;
const isTestSite = href.includes("test_scripts")

/**
 * Main application component
 * Manages the application state and renders the primary UI components
 * 
 * @component
 * @returns {JSX.Element} Rendered application
 */
function App() {

  /**
  * State for GeoJSON data to be displayed on the map
  * @type {[Object|null, Function]} State and setter for GeoJSON data
  */
  const [geojsonData, setGeojsonData] = useState(null)
  
  /**
  * State for the base data URL
  * @type {[string, Function]} State and setter for data URL
  */
  const [dataURL, setDataURL] = useState('')
  
  /**
  * State for parsed query string parameters
  * @type {[Object, Function]} State and setter for query string object
  */
  const [queryStringObj, setQueryStringObj] = useState({})
  
  /**
  * State to track if data should be loaded from query string
  * @type {[boolean, Function]} State and setter for loading from query string flag
  */
  const [loadFromQueryString, setLoadFromQueryString] = useState(false);
  
  /**
  * State to track if UI elements should be hidden
  * @type {["interactive"|"plot", Function]} State and setter for display type (interactive or static plots)
  */
  const [displayType, setDisplayType] = useState("interactive");

  /**
  * State to track if UI elements should be hidden
  * @type {[boolean, Function]} State and setter for UI visibility
  */
  const [uIIsHidden, setUIIsHidden] = useState(false);

  /**
  * State to track if help menu is open
  * @type {[boolean, Function]}
  */
  const [helpMenuOpen, setHelpMenuOpen] = useState(false);

  /**
  * Boundary / road overlay toggles for the map's layers menu (persisted). Owned
  * here so the share link can record them alongside the legend's layers.
  */
  const [shownOverlays, setShownOverlays] = useShownOverlays();

  /**
  * Banners: the prototype warning closes for the current visit and returns on
  * the next one (the wpc-urrd / wpc-wssi convention); so does the dev-site notice.
  */
  const [showPrototypeAlert, setShowPrototypeAlert] = useState(true);
  const [showDevSiteAlert, setShowDevSiteAlert] = useState(true);

  /**
  * Viewport y where the header (navbar + banners) ends and the map begins. The
  * map and everything floating over it position from this rather than a fixed
  * offset, so dismissing a banner lets the map expand into the space.
  */
  const [headerEndRef, mapTop] = useFlowTop();

  /**
   * Effect to initialize data URL and parse query string on component mount
   */
  useEffect(() => {


    let tmpDataUrl;

    // On localhost WPC_ORIGIN is the Vite dev-server proxy (WPC sends no CORS
    // headers), pointed at the dev data like the test site; deployed, the site
    // is same-origin with the data.
    if (isTestSite) {
      tmpDataUrl = window.location.origin + "/verification/mpd_verif/dev/";
    } else if (href.includes("localhost")) {
      tmpDataUrl = `${WPC_ORIGIN}/verification/mpd_verif/dev/`;
    } else {
      tmpDataUrl = window.location.origin + "/verification/mpd_verif/";
    }

    setDataURL(tmpDataUrl);
    setQueryStringObj(queryString.parse(location.search));
  }, []);

  /**
  * Effect to clear geojson data when display type changes
  */
  useEffect(() => {
    if(displayType === "plot") {
      setGeojsonData(null)
    }
  },[displayType])

  /**
  * Toggle visibility of UI elements
  */
  const toggleUIVisibility = () => {
    setUIIsHidden(!uIIsHidden)
  }

  /**
   * Update the GeoJSON data for the map
   * 
   * @param {Object} newData - New GeoJSON data to display on the map
   */
  const handleMapDataChange = (newData) => {
    setGeojsonData(newData)
  }

  return (
    <>
      <MapProvider>
        <div className="App">
          <div className="relative">
            <div className="z-50 relative">
              <NavBar/>
            </div>
            { showPrototypeAlert &&
              <Alert className="z-20 relative flex justify-center" severity="error" onClose={() => setShowPrototypeAlert(false)}>****THIS IS A PROTOTYPE WEBSITE****</Alert>
            }
            { isTestSite && showDevSiteAlert &&
              <Alert className="z-20 relative flex justify-center" severity="warning" onClose={() => setShowDevSiteAlert(false)}>This is the development version of the MPD Verification site. Please see <a href="https://www.wpc.ncep.noaa.gov/mpd-verification/">https://www.wpc.ncep.noaa.gov/mpd-verification/</a> for live data.</Alert>
            }
            {/* In-flow anchor marking where the header ends (see mapTop) */}
            <div ref={headerEndRef} aria-hidden="true" />
            {displayType === "interactive" ?
              <div>
                {/* Under the layers button: 8px in, the 34px button, then an 8px gap */}
                <div className="z-20 fixed left-[8px]" style={{ top: mapTop + 50 }}>
                  <Tooltip 
                    placement="right"
                    title="Toggle UI Visibility"
                  >
                    <IconButton onClick={toggleUIVisibility} aria-label="delete">
                      { uIIsHidden ?
                        <VisibilityOffIcon />
                      :
                        <VisibilityIcon />
                      }
                    </IconButton>
                  </Tooltip>
                </div>
                <div className={ uIIsHidden ? 'hidden' : null}>
                  <SelectionMenu 
                    geojsonData={geojsonData} 
                    handleMapDataChange={handleMapDataChange} 
                    dataURL={dataURL}
                    queryStringObj={queryStringObj}
                    setQueryStringObj={setQueryStringObj}
                    loadFromQueryString={loadFromQueryString}
                    setLoadFromQueryString={setLoadFromQueryString}
                    setDisplayType={setDisplayType}
                    setHelpMenuOpen={setHelpMenuOpen}
                    shownOverlays={shownOverlays}
                    mapTop={mapTop}
                  />
                </div>
                <MapDisplay
                  dataURL={dataURL}
                  geojsonData={geojsonData}
                  queryStringObj={queryStringObj}
                  loadFromQueryString={loadFromQueryString}
                  setLoadFromQueryString={setLoadFromQueryString}
                  uIIsHidden={uIIsHidden}
                  shownOverlays={shownOverlays}
                  setShownOverlays={setShownOverlays}
                  mapTop={mapTop}
                />
              </div>
            : displayType === "plot" ?
              <div>
                <ImageDisplay
                  setDisplayType={setDisplayType}
                  setHelpMenuOpen={setHelpMenuOpen}
                />
              </div>
            :
              null
            }

          </div>
        </div>
      </MapProvider>
      <AboutModal onClose={()=>{setHelpMenuOpen(false)}} open={helpMenuOpen} displayType={displayType}/> 
    </>
  )
}

export default App