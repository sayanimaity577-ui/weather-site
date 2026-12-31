SKYCAST — LIVE WEATHER DASHBOARD
Project 04 | InternCircle Fullstack Web Development

FILES
- index.html: page structure and search form
- style.css: responsive layout and visual design
- app.js: Open-Meteo API calls, rendering, validation and error handling

HOW TO RUN
1. Extract the ZIP file.
2. Open the extracted folder in VS Code.
3. Install/enable the Live Server extension if it is not already installed.
4. Right-click index.html and choose "Open with Live Server".
5. Search for a city, for example Kolkata, London or Pune.
6. Try an empty search and an unknown city to test validation and error messages.

API USED
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast
Open-Meteo is used without an API key. Internet access is required.

HOW ERRORS ARE HANDLED
- Empty input: asks the user to type a city.
- Unknown city: displays a friendly "City not found" message.
- HTTP/API errors: checks response.ok before parsing JSON and shows a helpful message.
- Network failure: catches fetch errors and asks the user to check their connection.
- Loading: displays a loading message and disables the Search button until the request finishes.

FEATURES
- Live current temperature and weather condition
- Five-day forecast with daily high and low temperatures
- Weather code labels and icons
- Responsive layout for mobile and desktop
- Last searched city saved in localStorage
- Search is submitted by button/Enter; API is not called on every keypress

SUBMISSION CHECKLIST
- Test a valid city and an unknown city.
- Test empty input.
- Capture a screenshot of the working dashboard.
- Publish the folder with GitHub Pages (or another static host).
- Submit the live app link, code link and a short note explaining error handling.

NOTE
This is a learning project. The API data depends on Open-Meteo availability and internet access.
