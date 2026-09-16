# deploy.config.sh — deploy targets for wpc-mpd-verif, read by the shared
# wpc-deploy script (https://github.com/atkingtornado/wpc-deploy). See its
# example.config.sh for every option.

APP_NAME="wpc-mpd-verif"

# Both prefixes hold this app's build (verified 2026-09-16). The app reads its
# data from /verification/mpd_verif/ (dev/ on the test site), a sibling of
# these prefixes, so the data is never under the deploy's reach.
#   "name|s3 prefix (bucket-relative)|public URL|flags"
TARGETS=(
  "dev|public/test_scripts/mpd-verification/|https://www.wpc.ncep.noaa.gov/test_scripts/mpd-verification/|"
  "production|public/mpd-verification/|https://www.wpc.ncep.noaa.gov/mpd-verification/|confirm"
)

# public/ holds only regions.png and vite.svg, genuine site files. No excludes.
ROOT_EXCLUDES=()
ROOT_FORCE_DIRS=()
