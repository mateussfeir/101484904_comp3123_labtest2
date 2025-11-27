# 101484904_comp312_labtest2

Weather Pulse is a responsive React application created for COMP 3123 Lab Test 2. It lets users search for any city and immediately view the current conditions plus a five–day forecast. Live data comes from the free [Open-Meteo](https://open-meteo.com/) API suite (geocoding and forecast endpoints). Whenever the network is unavailable the app falls back to the provided `weather_api_output.json` sample so the UI remains functional.

## Features
- 🔍 City search with instant validation and helpful error handling.
- ☀️ Detailed current-conditions card with temperature, humidity, pressure, wind, min/max, icon, and geo coordinates.
- 📅 Five-day forecast fed by Open-Meteo daily data.
- 🧊 Elegant “glassmorphism” UI inspired by the reference designs (custom background, typography, gradients, icons from OpenWeatherMap CDN).
- 🪫 Offline-friendly fallback that hydrates the UI using `src/data/sampleWeather.json` (copy of the root JSON file supplied with the lab).

## Tech stack
- React 18 with hooks and prop-driven components.
- Vite for fast local development and optimized builds.
- Vanilla CSS with a themed glass UI.

## Getting started
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Run the dev server**
   ```bash
   npm run dev
   ```
   Vite will print a local URL (default http://localhost:5173). Open that in your browser to interact with the app.
3. **Build for production**
   ```bash
   npm run build
   npm run preview
   ```
   `npm run preview` serves the production build so you can verify before deploying to Vercel/Render/Railway.

## API details
- **Open-Meteo Geocoding** – `https://geocoding-api.open-meteo.com/v1/search?name=<CITY>&count=1&language=en&format=json`
- **Open-Meteo Forecast** – `https://api.open-meteo.com/v1/forecast?latitude=<LAT>&longitude=<LON>&current_weather=true&hourly=temperature_2m,relativehumidity_2m,pressure_msl&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=<TZ>`

No API keys are required. The responses are mapped to UI-friendly props and icons; weather codes are translated to OpenWeatherMap icon IDs. If either request fails, the app swaps to `sampleWeather.json` (mirrors `weather_api_output.json`) so instructors can still mark UI behaviour offline.

## Project structure
```
src/
 ├─ components/      → SearchBar, WeatherCard, ForecastList
 ├─ data/            → sampleWeather.json (fallback payload)
 ├─ App.jsx          → Fetching logic, state, layout, props usage
 ├─ App.css          → Design inspired by the reference mockups
 ├─ index.css        → Base typography / background
 └─ main.jsx         → Entry point
```

## Screenshots and documentation checklist
- Add screenshots/GIFs of the running UI to this README (e.g., place them in a `docs/` folder and embed here).
- Include the same screenshots plus GitHub link in the `.docx` submission document as required.
- Capture Open-Meteo/Postman responses for the geocoding + forecast endpoints and include them in the `.docx`.
- Zip the project (without `node_modules`) as `101484904_comp312_labtest2.zip` before uploading to D2L.

## Hosting
Deploy the `dist/` folder to Vercel/Render/Railway. For Vercel:
```bash
npm run build
vercel deploy --prebuilt
```
No environment variables are needed because Open-Meteo is keyless.

## Notes
- Update `src/data/sampleWeather.json` with any new sample payloads you capture so the offline experience stays fresh.
- If you switch to another public API, document the change in this README and adjust the fetch URLs in `src/App.jsx`.
- Remember to run `npm run lint` (if you add ESLint) or your preferred formatter before committing.
