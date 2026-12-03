# Bugfix Design

## Root Cause
`geocodeCity` in `app.js` uses `https://geocoding.geo.census.gov/geocoder/locations/invalid?...`. The endpoint is invalid, so `response.ok` is false and the catch block throws "Location lookup failed."

## Fix
Restore the Nominatim URL in `geocodeCity`. Nothing else changes.

```js
const url = 'https://nominatim.openstreetmap.org/search?q=' + encodeURIComponent(city) +
  '&countrycodes=us&format=json&limit=1';
```

## Verification
- `node --check app.js` passes.
- `grep -n census app.js` returns nothing.
- Manual: search "Denver" at localhost:8080 and confirm the weather renders.
