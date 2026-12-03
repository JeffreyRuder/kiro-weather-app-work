# Tech

## Stack
- Plain HTML and vanilla JavaScript (`index.html`, `app.js`). No framework, bundler, or npm dependencies.
- Python 3 `http.server` for local serving.
- External APIs: Nominatim (`nominatim.openstreetmap.org`, restricted to `countrycodes=us`) then `api.weather.gov` (`/points/{lat},{lon}` then the `properties.forecast` URL).

## Conventions
- Plain functions only. No classes, interfaces, or caching.
- Do not hardcode city names. Pass the user's input straight to Nominatim.
- Geocode with Nominatim to avoid CORS errors.
- Use relative paths (`app.js`, not `/app.js`) for scripts, styles, and links so the app works behind the IDE port proxy.
- Build the DOM with `createElement` and `textContent`, not `innerHTML`.
- Use async/await with `fetch`. Check `response.ok`, and throw user-friendly error messages that are shown in `#status`.
- Testing is minimal: `node --check app.js` is enough. Do not add test infrastructure.
- Do not open a browser. The user tests at forwarded port 8080.

## Commands
- Start the server: `./start.sh` (runs `python3 -m http.server 8080` in the background, logs to `server.log`)
- Validate JavaScript: `node --check app.js`

## Environment
Amazon Linux, Bash.
