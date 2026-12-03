# Requirements Document

## Introduction

The US Weather App is a simple single-page web application built with HTML and JavaScript. A user enters a United States city name, and the app displays the current conditions and a 5-day forecast table for that city, with a weather icon for each. The app converts the city name to coordinates with the Nominatim geocoding service (which avoids CORS errors) and retrieves weather data from the National Weather Service API (api.weather.gov). The app is served locally on port 8080 by a Bash script.

Delivery notes for later phases: the implementation plan contains no more than 6 tasks, and once basic functionality works, the prototype is started on port 8080 and the User is asked to test it in their browser.

## Glossary

- **Weather_App**: The browser-based single-page web application that accepts a city name and displays weather information.
- **User**: A person who enters a city name in the Weather_App.
- **Geocoder**: The Nominatim geocoding service used to convert a city name into latitude and longitude.
- **NWS_API**: The National Weather Service API at api.weather.gov, the source of weather data.
- **Forecast_Endpoint**: The forecast URL returned by the NWS_API `/points/{latitude},{longitude}` endpoint.
- **Forecast_Period**: One entry returned by the Forecast_Endpoint, containing a period name, temperature, short forecast text, wind speed, and wind direction.
- **Current_Conditions**: The first Forecast_Period, shown as the present weather: temperature, short forecast text, wind speed, wind direction, and weather icon.
- **Forecast_Table**: An HTML table showing the first 10 Forecast_Periods (5 days of day and night periods), one row per Forecast_Period.
- **Weather_Icon**: An emoji chosen by matching keywords in the short forecast text (for example sunny, rain, cloudy, snow, thunderstorm, fog, wind, clear).
- **Start_Script**: The Bash script that starts the local HTTP server.
- **HTTP_Server**: The Python `http.server` process listening on port 8080.

## Requirements

### Requirement 1: Search for a City

**User Story:** As a User, I want to enter a US city name and have the app find its location, so that weather can be retrieved for the right place.

#### Acceptance Criteria

1. THE Weather_App SHALL provide a text input for a city name and a submit button.
2. WHEN the User submits a city name, THE Weather_App SHALL pass the city name entered by the User to the Geocoder, restricted to the United States.
3. IF the User submits an empty city name, THEN THE Weather_App SHALL display a message asking the User to enter a city name.
4. WHEN the Geocoder returns a result, THE Weather_App SHALL use the latitude and longitude of the first result to query the NWS_API.
5. IF the Geocoder returns no result, THEN THE Weather_App SHALL display a message stating that the city was not found in the United States.
6. IF the Geocoder request fails, THEN THE Weather_App SHALL display an error message stating that the location lookup failed.
7. THE Weather_App SHALL contain no hardcoded city names in its source code.

### Requirement 2: Display Current Conditions

**User Story:** As a User, I want to see the current weather conditions with an icon, so that I know what the weather is like now.

#### Acceptance Criteria

1. WHEN the Weather_App has latitude and longitude, THE Weather_App SHALL request the Forecast_Endpoint URL from the NWS_API `/points/{latitude},{longitude}` endpoint and then request the forecast from the Forecast_Endpoint.
2. WHEN the NWS_API returns forecast data, THE Weather_App SHALL display the Current_Conditions together with the city name entered by the User and the resolved location name.
3. WHILE a lookup is in progress, THE Weather_App SHALL display a loading message.
4. IF an NWS_API request fails or returns no Forecast_Periods, THEN THE Weather_App SHALL display an error message stating that weather data is unavailable.

### Requirement 3: Display the 5-Day Forecast Table

**User Story:** As a User, I want to see a 5-day forecast in a table, so that I can plan ahead.

#### Acceptance Criteria

1. WHEN the NWS_API returns forecast data, THE Weather_App SHALL display a Forecast_Table containing the first 10 Forecast_Periods.
2. THE Weather_App SHALL display in each Forecast_Table row the Forecast_Period name, temperature with its unit, short forecast text, and Weather_Icon.
3. WHEN the User submits a new city name, THE Weather_App SHALL replace the previously displayed Current_Conditions and Forecast_Table with the new results.

### Requirement 4: Show Weather Icons

**User Story:** As a User, I want an icon that matches the weather, so that I can understand conditions at a glance.

#### Acceptance Criteria

1. WHEN the Weather_App displays Current_Conditions or a Forecast_Table row, THE Weather_App SHALL display the Weather_Icon matching the short forecast text of that Forecast_Period.
2. THE Weather_App SHALL map short forecast text to a distinct Weather_Icon for each of sunny or clear, rainy, cloudy, snowy, and stormy conditions.
3. IF the short forecast text matches no known keyword, THEN THE Weather_App SHALL display a default Weather_Icon.

### Requirement 5: Run Locally

**User Story:** As a User, I want the app to run locally in my browser, so that I can test it easily.

#### Acceptance Criteria

1. THE Weather_App SHALL consist of static HTML and JavaScript files that reference each other with relative paths.
2. WHEN the Start_Script is run, THE Start_Script SHALL start the HTTP_Server on port 8080 as a background process using `python3 -m http.server 8080`.
3. THE Weather_App SHALL implement its logic without caching, classes, or interfaces.
4. WHEN the command `node --check` is run on the JavaScript file, THE command SHALL report no syntax errors.

### Requirement 6: Switch Temperature Units
**User Story:** As a User, I want to switch between Celsius and Fahrenheit, so that I can read temperatures in the unit I prefer.
#### Acceptance Criteria
1. THE Weather_App SHALL provide a toggle button that switches the displayed temperature unit between Fahrenheit and Celsius, with Fahrenheit as the default.
2. WHEN the User activates the toggle button, THE Weather_App SHALL convert the temperatures in the Current_Conditions and the Forecast_Table to the selected unit, rounded to whole degrees, without a new request to the NWS_API.
3. WHEN the User submits a new city name, THE Weather_App SHALL display temperatures in the currently selected unit.
