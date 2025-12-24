const API_KEY = "261fe57bcf4b43b777823b0c1f974481";
const KELVIN_TO_CELSIUS = 273.15;



// DOM Elements
const cityInput = document.querySelector(".city-input");
const searchBtn = document.querySelector(".search-btn");
const locationBtn = document.querySelector(".location-btn");


const locationDiv = document.querySelector(".location");
const temperatureDiv = document.querySelector(".temperature");
const conditionDiv = document.querySelector(".condition");
const hourlyDiv = document.querySelector(".hourly");
const forecastDiv = document.querySelector(".forecast");

const setBackgroundVideo = (weatherCondition) => {
    const videoSource = document.getElementById("video-source");

    if (weatherCondition === 'Clear') {
        videoSource.src = 'assets/videos/background.mp4/Sunny.MP4';
    } else if (weatherCondition === 'Thunderstorm') {
        videoSource.src = 'assets/videos/background.mp4/thunder.MP4';
    } else if (weatherCondition === 'Clouds') {
        videoSource.src = 'assets/videos/background.mp4/Overcast.MP4';
    } else if (weatherCondition === 'Snow') {
        videoSource.src = 'assets/videos/background.mp4/Snow.MP4';
    } else if (weatherCondition === 'Rain' || weatherCondition === 'Drizzle') {
        videoSource.src = 'assets/videos/background.mp4/rain.mp4';
    } else if (weatherCondition === 'Windy') {
        videoSource.src = 'assets/videos/background.mp4/Windy.MP4';
    } else {
        videoSource.src = 'assets/videos/background.mp4/default.mp4';
    }

    const video = document.getElementById("background-video");
    video.load();
    video.play();
};

const updateWeatherUI = (data) => {
    const city = data.city.name;
    const current = data.list[0];
    const condition = current.weather[0].description;
    const mainCondition = current.weather[0].main;
    const tempCelsius = (current.main.temp - KELVIN_TO_CELSIUS).toFixed(1);

    // Update main weather info
    locationDiv.textContent = city;
    temperatureDiv.textContent = `${tempCelsius}°`;
    conditionDiv.textContent = condition.charAt(0).toUpperCase() + condition.slice(1);

    setBackgroundVideo(mainCondition);

    // Clear previous cards
    hourlyDiv.innerHTML = "";
    forecastDiv.innerHTML = "";

    // Hourly forecast (next 6 time points ~ 18 hrs)
    const hourly = data.list.slice(0, 6);
    hourly.forEach((hour, index) => {
        const time = index === 0 ? "Now" : new Date(hour.dt_txt).toLocaleTimeString([], { hour: 'numeric' });
        const icon = hour.weather[0].icon;
        const temp = (hour.main.temp - KELVIN_TO_CELSIUS).toFixed(1);

        const card = `
            <div class="hour-card">
                <p>${time}</p>
                <img src="https://openweathermap.org/img/wn/${icon}.png" alt="icon">
                <p>${temp}°</p>
            </div>
        `;
        hourlyDiv.insertAdjacentHTML("beforeend", card);
    });

    // Daily forecast (5 unique upcoming days)
    const seenDays = new Set();
    const daily = data.list.filter(item => {
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString(undefined, { weekday: "long" });
        if (!seenDays.has(day)) {
            seenDays.add(day);
            return true;
        }
        return false;
    }).slice(1, 6); // Skip current day

    daily.forEach(dayItem => {
        const day = new Date(dayItem.dt_txt).toLocaleDateString(undefined, { weekday: "long" });
        const max = (dayItem.main.temp_max - KELVIN_TO_CELSIUS).toFixed(0);
        const min = (dayItem.main.temp_min - KELVIN_TO_CELSIUS).toFixed(0);
        const icon = dayItem.weather[0].icon;

        const dayHtml = `
            <div class="forecast-day">
                <span>${day}</span>
                <div class="temps">
                    <img src="https://openweathermap.org/img/wn/${icon}.png" alt="icon" style="width: 40px; height: 40px;">
                    <span>${max}°</span>
                    <span>${min}°</span>
                </div>
            </div>
        `;
        forecastDiv.insertAdjacentHTML("beforeend", dayHtml);
    });
};

const fetchWeather = async (lat, lon) => {
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    try {
        const res = await fetch(url);
        const data = await res.json();
        updateWeatherUI(data);
    } catch (err) {
        alert("Failed to fetch weather data.");
    }
};

const getCityCoordinates = () => {
    const city = cityInput.value.trim();
    if (!city) return;

    const geoURL = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${API_KEY}`;
    fetch(geoURL)
        .then(res => res.json())
        .then(data => {
            if (!data.length) return alert("City not found.");
            const { lat, lon } = data[0];
            fetchWeather(lat, lon);
        })
        .catch(() => alert("Error fetching city coordinates."));
};

const getUserCoordinates = () => {
    navigator.geolocation.getCurrentPosition(
        pos => {
            const { latitude, longitude } = pos.coords;
            fetchWeather(latitude, longitude);
        },
        err => {
            if (err.code === err.PERMISSION_DENIED) {
                alert("Location permission denied.");
            } else {
                alert("Unable to fetch your location.");
            }
        }
    );
};

// Event listeners
searchBtn.addEventListener("click", getCityCoordinates);
locationBtn.addEventListener("click", getUserCoordinates);
cityInput.addEventListener("keyup", e => {
    if (e.key === "Enter") getCityCoordinates();
});

window.addEventListener('DOMContentLoaded', () => {
    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                fetchWeather(latitude, longitude);
            },
            error => {
                console.error("Geolocation error:", error);
                alert("Unable to retrieve your location.");
            }
        );
    } else {
        alert("Geolocation is not supported by your browser.");
    }
});
