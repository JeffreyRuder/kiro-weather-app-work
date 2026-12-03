# Bugfix Requirements Document

## Introduction

Every city search fails with "Location lookup failed." Commit 278929d changed the URL in `geocodeCity` (app.js) from Nominatim to `https://geocoding.geo.census.gov/geocoder/locations/invalid`. That path does not exist, and the Census geocoder does not accept `q`/`countrycodes`/`format=json` or return the `[{lat, lon, display_name}]` shape the app reads. This breaks the original spec (us-weather-app Req 1).

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a User submits any city name, THEN the Weather_App requests the Census `locations/invalid` URL, receives an HTTP error, and shows "Location lookup failed."
1.2 WHEN the request does not fail, THEN the Weather_App cannot read coordinates because the response is not a Nominatim-style array.

### Expected Behavior (Correct)

2.1 WHEN a User submits a valid US city name, THEN the Weather_App SHALL request `https://nominatim.openstreetmap.org/search?q=<city>&countrycodes=us&format=json&limit=1` and use the first result's latitude and longitude.
2.2 WHEN Nominatim returns an empty array, THEN the Weather_App SHALL show "City not found in the United States."
2.3 IF the Nominatim request fails, THEN the Weather_App SHALL show "Location lookup failed."

### Unchanged Behavior (Regression Prevention)

3.1 WHEN the input is empty, THEN the Weather_App SHALL CONTINUE TO show "Please enter a city name."
3.2 WHEN geocoding succeeds, THEN the Weather_App SHALL CONTINUE TO call the NWS API and render current conditions, the forecast table, and icons unchanged.
3.3 The Weather_App SHALL CONTINUE TO pass the User's text to the geocoder unchanged, with no hardcoded city names.
