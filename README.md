# US Weather App

This app is being created in the context of a spec-driven development workshop provided by Amazon Web Services. It illustrates how Kiro facilitates spec-driven development by using spec files that apply EARS syntax (Easy Approach to Requirements Syntax).

## What the app does

You enter a US city name. The app geocodes it with Nominatim (which avoids CORS errors), then gets weather from the National Weather Service API (api.weather.gov). It shows:

- Current conditions: temperature, short forecast, wind speed and direction
- A 5-day forecast table (10 day and night periods)
- A weather icon (emoji) for each period

The app is plain HTML and JavaScript (`index.html`, `app.js`). It has no hardcoded city names, caching, or classes.

## Spec and steering files

Spec files in `.kiro/specs/us-weather-app/`:

- `requirements.md`: user stories and acceptance criteria written in EARS syntax
- `design.md`: architecture, functions, and error handling
- `tasks.md`: the implementation plan

Steering file in `.kiro/steering/`:

- `project-steering.md`: project-wide rules that Kiro follows, such as the tech stack, relative paths, and limited testing

## Run it

```bash
./start.sh
```

This starts `python3 -m http.server 8080` in the background and writes output to `server.log`. Open port 8080 in your browser (`http://localhost:8080`).

Behind an IDE proxy, include the trailing slash, for example `.../proxy/8080/`.

To check the JavaScript syntax: `node --check app.js`
