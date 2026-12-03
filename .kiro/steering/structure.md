# Structure

```
/
├── index.html     # Page markup, inline CSS, loads app.js (ids: search-form, city-input, status, result)
├── app.js         # All logic: geocodeCity, getForecast, getIcon, getPeriodLabel, renderWeather, handleSubmit
├── start.sh       # Starts the local server on port 8080 in the background
├── server.log     # Server output (generated)
├── README.md      # Overview and run instructions
└── .kiro/
    ├── steering/  # Project rules for Kiro (project-steering.md, product.md, tech.md, structure.md)
    └── specs/us-weather-app/   # requirements.md (EARS), design.md, tasks.md
```

## Notes
- The app is flat: one HTML file and one JS file at the repo root. Don't add folders or split files without a reason.
- Flow: `handleSubmit` calls `geocodeCity`, then `getForecast`, then `renderWeather`.
- For feature work, update the matching spec files in `.kiro/specs/us-weather-app/` first.
