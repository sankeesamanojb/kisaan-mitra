// routes/weather.js
const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');
const { query, validationResult } = require('express-validator');

// ─── Fallback Mock Data (when no API key) ────────────────────────────────────
function getMockWeather(city) {
  const conditions = ['Clear sky', 'Partly cloudy', 'Light rain', 'Overcast'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  const temp = Math.floor(Math.random() * 20) + 18; // 18-38°C

  return {
    city,
    country: 'IN',
    temperature: temp,
    feels_like: temp - 2,
    humidity: Math.floor(Math.random() * 40) + 50,
    wind_speed: Math.floor(Math.random() * 20) + 5,
    condition,
    icon: '☀️',
    visibility: '10 km',
    sunrise: '06:12 AM',
    sunset: '06:45 PM',
    forecast: [1, 2, 3, 4, 5].map(day => ({
      day: new Date(Date.now() + day * 86400000).toLocaleDateString('en-IN', { weekday: 'short' }),
      high: temp + Math.floor(Math.random() * 4),
      low: temp - Math.floor(Math.random() * 6) - 2,
      condition: conditions[Math.floor(Math.random() * conditions.length)],
    })),
    farming_advisory: generateFarmingAdvisory(condition, temp),
    source: 'Mock Data (Add OPENWEATHER_API_KEY for live data)',
  };
}

function generateFarmingAdvisory(condition, temp) {
  const advisories = [];
  if (condition.includes('rain')) {
    advisories.push('🌧️ Postpone pesticide spraying - rain will wash away chemicals.');
    advisories.push('💧 Ensure proper drainage in fields to prevent waterlogging.');
  }
  if (temp > 35) {
    advisories.push('🌡️ High temperature: Irrigate crops early morning or late evening.');
    advisories.push('🌱 Young seedlings may need shade protection.');
  }
  if (condition.includes('Clear') && temp < 30) {
    advisories.push('✅ Ideal conditions for field operations and harvesting.');
    advisories.push('🌾 Good time to apply fertilizers - no rain expected.');
  }
  if (advisories.length === 0) {
    advisories.push('📋 Monitor crop conditions regularly. Contact local KVK for advice.');
  }
  return advisories;
}

/**
 * @swagger
 * /api/weather:
 *   get:
 *     summary: Get current weather and 5-day forecast for a city
 *     tags: [Weather]
 *     parameters:
 *       - in: query
 *         name: city
 *         required: true
 *         schema: { type: string }
 *         example: "Ludhiana"
 *     responses:
 *       200:
 *         description: Current weather + forecast + farming advisory
 */
router.get('/', [
  query('city').trim().notEmpty().withMessage('City name is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { city } = req.query;
  const apiKey = process.env.OPENWEATHER_API_KEY;

  // Use live OpenWeatherMap API if key is available
  if (apiKey && apiKey !== 'your_openweather_api_key_here') {
    try {
      const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},IN&appid=${apiKey}&units=metric`;
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)},IN&appid=${apiKey}&units=metric&cnt=40`;

      const [currentRes, forecastRes] = await Promise.all([
        fetch(currentUrl),
        fetch(forecastUrl),
      ]);

      if (!currentRes.ok) {
        const err = await currentRes.json();
        return res.status(404).json({ success: false, message: `City not found: ${city}`, detail: err.message });
      }

      const current = await currentRes.json();
      const forecast = await forecastRes.json();

      // Group forecast by day
      const dailyForecasts = {};
      forecast.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0];
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = { temps: [], conditions: [] };
        }
        dailyForecasts[date].temps.push(item.main.temp);
        dailyForecasts[date].conditions.push(item.weather[0].description);
      });

      const fiveDayForecast = Object.entries(dailyForecasts)
        .slice(1, 6)
        .map(([date, data]) => ({
          day: new Date(date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' }),
          high: Math.round(Math.max(...data.temps)),
          low: Math.round(Math.min(...data.temps)),
          condition: data.conditions[Math.floor(data.conditions.length / 2)],
        }));

      const condition = current.weather[0].description;
      const temp = Math.round(current.main.temp);

      return res.json({
        success: true,
        city: current.name,
        country: current.sys.country,
        temperature: temp,
        feels_like: Math.round(current.main.feels_like),
        humidity: current.main.humidity,
        wind_speed: Math.round(current.wind.speed * 3.6), // m/s to km/h
        condition: condition.charAt(0).toUpperCase() + condition.slice(1),
        icon: `https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`,
        visibility: `${(current.visibility / 1000).toFixed(1)} km`,
        pressure: `${current.main.pressure} hPa`,
        forecast: fiveDayForecast,
        farming_advisory: generateFarmingAdvisory(condition, temp),
        source: 'OpenWeatherMap Live',
      });
    } catch (fetchErr) {
      console.error('Weather API error:', fetchErr);
      // Fall through to mock data
    }
  }

  // Return mock data
  res.json({ success: true, data: getMockWeather(city) });
});

module.exports = router;
