# MPD Verification Website

This is the official codebase for the [MPD Verification tool](https://www.wpc.ncep.noaa.gov/mpd-verification/), developed using [React](https://reactjs.org/) and [Vite](https://vitejs.dev/). The application visualizes Mesoscale Precipitation Discussion (MPD) verification statistics produced by the Weather Prediction Center (WPC).

## Features

- **Dual MPD Selection Modes**:
  - Select by MPD number & year: Select an MPD by manually specifying the MPD number and issuance year.
  - Select by Date: Select an MPD from a list of MPDs issued for a given date.

- **MPD Info & Statistics Display**:
  - View various MPD verification statistics and metadata in a central display window.

- **Map Overlays**:
  - Overlay various relevant data layers such as LSRs, StageIV, etc. (legend), plus
    geographic boundaries and major roads (the floating layers button).

- **Share Link**:
  - Generate a link to share a specific view with others.



## Prerequisites

- Node.js (v14.0.0 or higher)
- npm 

## Tech Stack

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)

## Getting Started

Follow the steps below to run the project locally.

### 1. Clone the Repository

```bash
git clone git@gitlab-ssh.nws.noaa.gov:wpc-operations/wpc-web/wpc-mpd-verif.git
cd wpc-mpd-verif
```

### 2. Install dependencies:

```bash
npm install
```

## Development

This project uses Vite as its build tool and development server. Vite provides fast hot module replacement (HMR) and optimized builds.

### Start Development Server

```bash
npm run dev
```

This will start the development server at `http://localhost:5173`.

### Development Features

  - **Hot Module Replacement (HMR)**: Changes to your code will be reflected immediately without a full page reload
  - **Error Overlay**: Errors will be displayed in the browser
  - **ESLint Integration**: Code quality issues will be highlighted during development

## Building for Production

To create a production build:

```bash
npm run build
```

This will generate optimized files in the `dist` directory.


## Dependencies

- **React:** UI library
- **react-map-gl** & **maplibre-gl**: Map rendering and interaction
- **react-select**: Enhanced dropdown selection
- **react-datepicker**: Date selection component
- **react-medium-image-zoom**: Image zoom functionality
- **@mui/material**: UI components (buttons, alerts, etc.)
- **@fortawesome/react-fontawesome**: Icon components
- **axios**: HTTP client for data fetching
- **dayjs**: Date manipulation
- **copy-to-clipboard**: Clipboard copy

## Usage

### Basic Use

- Use either method of MPD selection to load verification statistics and map data for a given MPD.
- Increment forward or backward in MPD number using the arrows within the statistics display window.
- Click on the MPD image in the bottom left of the screen to enlarge it
- Toggle the UI using the "eye" icon in the top left of the page

### Interactive Map View

- Use standard map controls for navigation:
    - Pan: Click and drag
    - Zoom: Scroll wheel
    - Rotate/Tilt: Right-click and drag
- Toggle layer visibility using the legend in the bottom-left corner of the page


## Customizing Vite Configuration

If you need to customize the Vite configuration, you can modify the `vite.config.js` file.

## Map

The interactive map draws the same basemap as wpc-urrd and wpc-wssi: the light
variant of their detailed MapLibre style (`src/constants/mapStyles.js`), served
from the WPC-hosted OpenMapTiles vector tiles rather than a third-party style
service. It carries land, water, borders, major highways and city labels, and
no water-body labels. The floating **layers button** at the map's top-right
(`src/features/LayerMenu.jsx`) toggles the geographic boundary overlays (state
borders on by default, FEMA regions, NWS CWAs, RFCs, counties) and the major
roads overlay, drawn from the tile pyramids under
`https://www.wpc.ncep.noaa.gov/geographical_boundaries/`; the choices persist
in `localStorage` and are recorded in share links (which still accept the ids
the former in-legend overlays used). The legend keeps the MPD data layers.

Those tile hosts and the MPD data send no CORS headers, so on localhost the
Vite dev server proxies them (`/proxy/wpc`, `/proxy/maptiler` in
`vite.config.js`; `src/constants/externalOrigins.js` switches the URLs). In
production the site is same-origin with them and no proxy is involved.

## Deploying

Deploys use the shared [wpc-deploy](https://github.com/atkingtornado/wpc-deploy)
script through the `deploy.sh` wrapper; this app's endpoints are listed in
`deploy.config.sh`.

```bash
./deploy.sh --list              # show the configured targets
./deploy.sh dev --dry-run       # build, then show what would change
./deploy.sh dev                 # build and deploy to the dev endpoint
./deploy.sh production          # prompts: type "production"
./deploy.sh dev --skip-build    # reuse existing ./dist
```

Requires the AWS CLI configured with credentials for the NOAA GovCloud account.
