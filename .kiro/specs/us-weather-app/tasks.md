# Implementation Plan: US Weather App

## Overview

Build the app in plain HTML and JavaScript with no classes, interfaces, or caching. Task 1 produces a working search with current conditions. Task 2 starts the prototype on port 8080 for the user to test. Tasks 3 and 4 add the forecast table and weather icons. The only automated check is `node --check app.js`. All paths are relative, and no city names appear in the code.

## Tasks

- [x] 1. Build search and current conditions
  - Create `index.html` with a city text input, a submit button, a status element, and a result element. Load `app.js` with the relative path `app.js`.
  - Create `app.js` with plain functions `handleSubmit`, `geocodeCity`, `getForecast`, `renderWeather`, and `showMessage`.
  - `geocodeCity` passes the user's text unchanged to Nominatim (`countrycodes=us`, `format=json`, `limit=1`) and returns the first result's lat, lon, and name, or `null` if there is none.
  - `getForecast` calls `https://api.weather.gov/points/{lat},{lon}`, follows `properties.forecast`, and returns `properties.periods`.
  - `handleSubmit` shows "Loading...", clears old results, shows the messages from the design's error handling table (empty input, city not found, lookup failed, weather unavailable), and calls `renderWeather` on success.
  - `renderWeather` shows the entered city name, the resolved location name, and the current conditions from the first period (temperature with unit, short forecast, wind speed and direction). Use `textContent` and `createElement`, not `innerHTML`.
  - Run `node --check app.js` and fix any errors.
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 2.1, 2.2, 2.3, 2.4, 3.3, 5.1, 5.3, 5.4_

- [x] 2. Start the prototype and ask the user to test it
  - Create `start.sh` as in the design (`cd "$(dirname "$0")"`, then `nohup python3 -m http.server 8080 > server.log 2>&1 &`). Make it executable.
  - Run `./start.sh` so the server runs in the background and does not block the terminal.
  - Do not open a browser. Ask the user to open the forwarded port 8080 in their own browser and try a city, an empty submit, and a nonsense name. Wait for their feedback before continuing.
  - _Requirements: 5.2_

- [x] 3. Add the forecast table
  - In `renderWeather`, build a table from `periods.slice(0, 10)` with one row per period showing name, temperature with unit, and short forecast.
  - Build the table with `createElement` and `textContent`. Replace the previous table on each new search.
  - Run `node --check app.js`.
  - _Requirements: 3.1, 3.2, 3.3_

- [x] 4. Add weather icons
  - Add `getIcon(shortForecast)` to `app.js`. It lowercases the text and returns an emoji by the first matching keyword, in the order from the design: thunder/storm, snow/flurries/sleet/ice, rain/showers/drizzle, fog/haze/mist, wind, cloud/overcast, sunny/clear/fair. It returns a default icon when nothing matches.
  - Show the icon in the current conditions and as a column in each forecast table row.
  - Run `node --check app.js`.
  - _Requirements: 4.1, 4.2, 4.3, 2.2, 3.2_

- [x] 5. Final checkpoint
  - Run `node --check app.js`. Check that the server on port 8080 is still running, and restart it with `./start.sh` if it is not.
  - Ask the user to refresh the forwarded port 8080 in their browser and confirm the forecast table and icons display correctly.

- [x] 6. Show the date next to bare day names in the forecast table
  - In the forecast table, when a period's `name` is a bare day name (a weekday such as "Friday", not "Friday Night", "Tonight", "This Afternoon", etc.), append the period's date from `startTime` as `(M/D/YYYY)`, for example `Friday (12/4/2026)`. Other periods show the name unchanged.
  - Take the date from the `startTime` string itself (the local date at the forecast location) rather than converting through the browser's time zone.
  - Run `node --check app.js`.

- [x] 7. Write README.md
  - Create `/awslabs/README.md` explaining that this app is being created in the context of a spec-driven development workshop provided by Amazon Web Services, and that it illustrates how Kiro facilitates spec-driven development by using spec files that apply EARS syntax.
  - Briefly describe the app, the spec files in `.kiro/specs/us-weather-app/` (requirements, design, tasks), the steering file, and how to run it (`./start.sh`, then open port 8080 with a trailing slash behind a proxy).

- [x] 8. Add td inline padding
  - In `index.html` styles (or an existing stylesheet if one is used), add a rule so `td` elements have a few px (for example 8px) of `padding-inline-start` and `padding-inline-end`.
  - Keep it simple. Use relative paths if a stylesheet is added.

- [x] 9. Add Celsius/Fahrenheit toggle
  - Add a `unit-toggle` button to `index.html`. In `app.js`, add `formatTemp` and `handleToggle`, and use `formatTemp` for the current temperature and each table row.
  - Run `node --check app.js`.
  - _Requirements: 6.1, 6.2, 6.3_
## Notes

- There are no optional tasks. Testing is limited to `node --check app.js`, per the project steering file.
- The design has no Correctness Properties section, so there are no property-based tests.
- Do not open a browser. The user tests at the forwarded port 8080.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5"] }
  ]
}
```
