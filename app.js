let useCelsius = false;
let lastWeather = null;
function formatTemp(p) {
  let value = p.temperature;
  if (useCelsius && p.temperatureUnit === 'F') {
    value = (value - 32) * 5 / 9;
  } else if (!useCelsius && p.temperatureUnit === 'C') {
    value = value * 9 / 5 + 32;
  }
  return Math.round(value) + '\u00B0' + (useCelsius ? 'C' : 'F');
}
function handleToggle() {
  useCelsius = !useCelsius;
  document.getElementById('unit-toggle').textContent = useCelsius ? 'Show \u00B0F' : 'Show \u00B0C';
  if (lastWeather) {
    renderWeather(lastWeather.city, lastWeather.place, lastWeather.periods);
  }
}
function showMessage(text) {
  document.getElementById('status').textContent = text;
}

async function geocodeCity(city) {
  const url = 'https://geocoding.geo.census.gov/geocoder/locations/invalid?q=' + encodeURIComponent(city) +
    '&countrycodes=us&format=json&limit=1';
  let results;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    results = await response.json();
  } catch (err) {
    throw new Error('Location lookup failed.');
  }
  if (!Array.isArray(results) || results.length === 0) {
    return null;
  }
  return { lat: results[0].lat, lon: results[0].lon, name: results[0].display_name };
}

async function getForecast(lat, lon) {
  try {
    const pointResponse = await fetch('https://api.weather.gov/points/' + lat + ',' + lon);
    if (!pointResponse.ok) {
      throw new Error('HTTP ' + pointResponse.status);
    }
    const point = await pointResponse.json();
    const forecastResponse = await fetch(point.properties.forecast);
    if (!forecastResponse.ok) {
      throw new Error('HTTP ' + forecastResponse.status);
    }
    const forecast = await forecastResponse.json();
    const periods = forecast.properties.periods;
    if (!Array.isArray(periods) || periods.length === 0) {
      throw new Error('No periods');
    }
    return periods;
  } catch (err) {
    throw new Error('Weather data is unavailable.');
  }
}

function getIcon(shortForecast) {
  const text = String(shortForecast || '').toLowerCase();
  const rules = [
    [['thunder', 'storm'], '\u26C8\uFE0F'],
    [['snow', 'flurries', 'sleet', 'ice'], '\u2744\uFE0F'],
    [['rain', 'showers', 'drizzle'], '\uD83C\uDF27\uFE0F'],
    [['fog', 'haze', 'mist'], '\uD83C\uDF2B\uFE0F'],
    [['wind'], '\uD83D\uDCA8'],
    [['cloud', 'overcast'], '\u2601\uFE0F'],
    [['sunny', 'clear', 'fair'], '\u2600\uFE0F']
  ];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i][0].some(function (word) { return text.includes(word); })) {
      return rules[i][1];
    }
  }
  return '\uD83C\uDF21\uFE0F';
}

function getPeriodLabel(p) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(p.startTime || ''));
  if (!days.includes(p.name) || !match) {
    return p.name;
  }
  return p.name + ' (' + Number(match[2]) + '/' + Number(match[3]) + '/' + match[1] + ')';
}

function renderWeather(city, place, periods) {
  lastWeather = { city: city, place: place, periods: periods };
  const result = document.getElementById('result');
  result.textContent = '';
  const current = periods[0];

  const heading = document.createElement('h2');
  heading.textContent = 'Weather for ' + city;
  result.appendChild(heading);

  const details = document.createElement('dl');
  [
    ['Location', place],
    ['Temperature', formatTemp(current)],
    ['Conditions', getIcon(current.shortForecast) + ' ' + current.shortForecast],
    ['Wind', current.windSpeed + ' ' + current.windDirection]
  ].forEach(function (item) {
    const dt = document.createElement('dt');
    dt.textContent = item[0];
    const dd = document.createElement('dd');
    dd.textContent = item[1];
    details.appendChild(dt);
    details.appendChild(dd);
  });
  result.appendChild(details);
  const table = document.createElement('table');
  table.id = 'forecast-table';
  const headRow = document.createElement('tr');
  ['Period', 'Temperature', 'Forecast', 'Icon'].forEach(function (label) {
    const th = document.createElement('th');
    th.textContent = label;
    headRow.appendChild(th);
  });
  table.appendChild(headRow);
  periods.slice(0, 10).forEach(function (p) {
    const row = document.createElement('tr');
    [getPeriodLabel(p), formatTemp(p), p.shortForecast, getIcon(p.shortForecast)].forEach(function (text) {
      const td = document.createElement('td');
      td.textContent = text;
      row.appendChild(td);
    });
    table.appendChild(row);
  });
  result.appendChild(table);
}

async function handleSubmit(event) {
  event.preventDefault();
  const result = document.getElementById('result');
  result.textContent = '';
  lastWeather = null;
  const city = document.getElementById('city-input').value.trim();
  if (!city) {
    showMessage('Please enter a city name.');
    return;
  }
  showMessage('Loading...');
  try {
    const place = await geocodeCity(city);
    if (!place) {
      showMessage('City not found in the United States.');
      return;
    }
    const periods = await getForecast(place.lat, place.lon);
    showMessage('');
    renderWeather(city, place.name, periods);
  } catch (err) {
    showMessage(err.message);
  }
}

document.getElementById('search-form').addEventListener('submit', handleSubmit);
document.getElementById('unit-toggle').addEventListener('click', handleToggle);
