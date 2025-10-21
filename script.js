// ===== CONFIG =====
const API_KEY = "b4bb3d013b95b5f443eab4a10a976df6"; // <-- paste your key here
const UNIT_DEFAULT = "metric"; // 'metric' = Celsius, 'imperial' = Fahrenheit

// ===== DOM =====
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const detectBtn = document.getElementById("detectBtn");
const weatherCard = document.getElementById("weatherCard");
const cityNameEl = document.getElementById("cityName");
const descriptionEl = document.getElementById("description");
const iconEl = document.getElementById("icon");
const tempValueEl = document.getElementById("tempValue");
const tempUnitEl = document.getElementById("tempUnit");
const toggleUnitBtn = document.getElementById("toggleUnit");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const msgEl = document.getElementById("msg");

// ===== state =====
let currentData = null; // latest fetched data
let currentUnit = UNIT_DEFAULT; // 'metric' or 'imperial'

// ===== helpers =====
function showMessage(text) {
  msgEl.textContent = text || "";
}
function iconUrl(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

// Fetch weather by city name
async function fetchWeatherByCity(city) {
  showMessage("Loading...");
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    currentData = data;
    updateUI(data);
    showMessage("");
  } catch (err) {
    showMessage("Error: " + err.message);
  }
}

// Fetch weather by coordinates
async function fetchWeatherByCoords(lat, lon) {
  showMessage("Loading...");
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error("Weather not found");
    const data = await res.json();
    currentData = data;
    updateUI(data);
    showMessage("");
  } catch (err) {
    showMessage("Error: " + err.message);
  }
}

// Update UI with API response
function updateUI(data) {
  weatherCard.hidden = false;
  cityNameEl.textContent = `${data.name}, ${data.sys?.country || ""}`;
  descriptionEl.textContent = data.weather?.[0]?.description || "";
  iconEl.src = iconUrl(data.weather?.[0]?.icon || "");
  tempValueEl.textContent = Math.round(data.main.temp);
  tempUnitEl.textContent = currentUnit === "metric" ? "°C" : "°F";
  feelsEl.textContent = Math.round(data.main.feels_like);
  humidityEl.textContent = data.main.humidity;
  windEl.textContent = data.wind.speed;
  // Make toggle button reflect opposite
  toggleUnitBtn.textContent = currentUnit === "metric" ? "Switch to °F" : "Switch to °C";
}

// Convert and re-fetch in other unit while preserving city or coords
function toggleUnit() {
  currentUnit = currentUnit === "metric" ? "imperial" : "metric";
  if (!currentData) return;
  // re-fetch using city name if available
  if (currentData.name) {
    fetchWeatherByCity(currentData.name);
  } else if (currentData.coord) {
    fetchWeatherByCoords(currentData.coord.lat, currentData.coord.lon);
  }
}

// ===== events =====
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) return showMessage("Type a city name");
  fetchWeatherByCity(city);
});

cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchBtn.click();
});

detectBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showMessage("Geolocation not supported by your browser.");
    return;
  }
  showMessage("Getting location...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      fetchWeatherByCoords(latitude, longitude);
    },
    (err) => {
      showMessage("Geolocation denied or unavailable.");
    },
    { timeout: 10000 }
  );
});

toggleUnitBtn.addEventListener("click", toggleUnit);

// ===== optional: show placeholder message =====
showMessage("Type a city or click 'Detect my location' to get started.");
