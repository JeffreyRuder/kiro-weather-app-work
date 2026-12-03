# Design Document

## Overview

The US Weather App is a static single-page app. The User enters a US city name. The browser sends that text to Nominatim (with `countrycodes=us`), takes the first result's latitude and longitude, and calls the National Weather Service (NWS) API. The app shows the Current_Conditions (first forecast period) and a Forecast_Table (first 10 periods), each with an emoji Weather_Icon.

Design decisions:

- **Nominatim for geocoding.** The NWS API needs coordinates, and Nominatim supports browser CORS requests, so there is no proxy. The user's text goes to Nominatim unchanged, and no city names appear in the source (Req 1.2, 1.7).
- **Plain functions, no state.** There are no classes, interfaces, or caches. Each search fetches fresh data and rewrites the result area (Req 3.3, 5.3).
- **Emoji icons from keyword matching.** No image assets or icon libraries are needed (Req 4).
- **Relative paths everywhere** (`app.js`, not `/app.js`), so the app works behind the IDE port proxy (Req 5.1).

Sources: [Nominatim search API](https://nominatim.org/release-docs/latest/api/Search/) and [NWS API documentation](https://www.weather.gov/documentation/services-web-api). Content was rephrased for compliance with licensing restrictions.

## Architecture

```mermaid
sequenceDiagram
    participant U as User
    participant A as app.js
    participant N as Nominatim
    participant W as api.weather.gov
    U->>A: submit city text
    A->>N: GET /search?q=city&countrycodes=us&format=json&limit=1
    N-->>A: [{lat, lon, display_name}]
    A->>W: GET /points/{lat},{lon}
    W-->>A: properties.forecast (URL)
    A->>W: GET forecast URL
    W-->>A: properties.periods[]
    A-->>U: current conditions + 10-row table
```

Files, all in the project root:

| File | Purpose |
|---|---|
| `index.html` | Form (text input, submit button), a status element, and a result element. Loads `app.js` with a relative path. |
| `app.js` | All logic as plain functions. |
| `start.sh` | Starts `python3 -m http.server 8080` in the background. |

## Components and Interfaces

All components are plain functions in `app.js`.

- `handleSubmit(event)`: Prevents the default form submit and reads and trims the input. If it is empty, it shows "Please enter a city name" (Req 1.3). Otherwise it shows "Loading..." (Req 2.3) and awaits `geocodeCity` and then `getForecast`. It then calls `renderWeather`, or `showMessage` on error. It clears the previous results before each search (Req 3.3).
- `geocodeCity(city)`: Fetches `https://nominatim.openstreetmap.org/search?q=<encodeURIComponent(city)>&countrycodes=us&format=json&limit=1`. It returns `{ lat, lon, name }` from the first result, or `null` if the array is empty. A network or HTTP failure throws an error with the message "Location lookup failed" (Req 1.4 to 1.6).
- `getForecast(lat, lon)`: Fetches `https://api.weather.gov/points/{lat},{lon}`, reads `properties.forecast`, then fetches that URL and returns `properties.periods`. Any failure, or an empty list, throws an error with the message "Weather data is unavailable" (Req 2.1, 2.4).
- `getIcon(shortForecast)`: Lowercases the text and returns an emoji by the first matching keyword, checked in this order (Req 4):

  | Keyword(s) | Icon |
  |---|---|
  | thunder, storm | ⛈️ |
  | snow, flurries, sleet, ice | ❄️ |
  | rain, showers, drizzle | 🌧️ |
  | fog, haze, mist | 🌫️ |
  | wind | 💨 |
  | cloud, overcast | ☁️ |
  | sunny, clear, fair | ☀️ |
  | no match | 🌡️ (default) |

- `renderWeather(city, place, periods)`: Writes the result area. It shows the heading with the entered city name and resolved location name. It shows Current_Conditions from `periods[0]` as a `dl` list of `dt` labels and `dd` values (icon, temperature and unit, `shortForecast`, wind speed and direction). It builds the Forecast_Table from `periods.slice(0, 10)`, with one row per period holding name, temperature with unit, short forecast, and icon (Req 2.2, 3.1, 3.2, 4.1).
- `formatTemp(p)`: Converts `p.temperature` from `p.temperatureUnit` to the selected unit (module variable `useCelsius`, default false), rounds it, and returns text such as `72°F` (Req 6.2).
- `handleToggle()`: Flips `useCelsius`, updates the button label, and calls `renderWeather` again with the last rendered arguments (Req 6.1 to 6.3).
- `showMessage(text)`: Writes text to the status element.

Setting `textContent` for API-supplied strings, rather than `innerHTML`, avoids injecting markup from responses or user input. The table is built with `createElement` and `textContent`.

`start.sh`:

```bash
#!/bin/bash
cd "$(dirname "$0")"
nohup python3 -m http.server 8080 > server.log 2>&1 &
echo "Server started on http://localhost:8080"
```

## Data Models

No persistent data and no classes. The app uses these plain object shapes from the APIs:

- Geocode result (used fields): `{ lat: "39.7", lon: "-104.9", display_name: "Denver, ..." }`
- Forecast period (used fields): `{ name, temperature, temperatureUnit, shortForecast, windSpeed, windDirection }`

## Error Handling

| Condition | Message shown | Req |
|---|---|---|
| Empty input | "Please enter a city name." | 1.3 |
| Nominatim returns `[]` | "City not found in the United States." | 1.5 |
| Nominatim request fails | "Location lookup failed." | 1.6 |
| NWS request fails or no periods | "Weather data is unavailable." | 2.4 |

All network calls run inside one `try/catch` in `handleSubmit`. The catch block passes the error message to `showMessage`. Nominatim's usage policy asks clients to identify themselves, and a browser sends its own Referer, so no extra header is set.

## Testing Strategy

Property-based testing does not apply. The app is a thin UI over two external APIs, and the only pure function is `getIcon`, a small keyword lookup. The steering file also rules out test infrastructure, so there is no Correctness Properties section.

- **Syntax check:** `node --check app.js` must report no errors (Req 5.4). This is the only automated test.
- **Manual check:** Once the app works, tasks start the server with `./start.sh`. The User then opens the forwarded port 8080 in their own browser and tries a few cities, an empty submit, and a nonsense name. The agent does not open a browser.

## Delivery Notes

- The task list in the next phase will have at most 6 tasks.
- Task order puts a working end-to-end prototype first. It starts the server on port 8080 early and asks the User to test it in their browser.
