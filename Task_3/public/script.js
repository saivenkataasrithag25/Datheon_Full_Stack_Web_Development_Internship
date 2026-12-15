// Replace this with your OpenWeatherMap API key
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const weatherContent = document.getElementById("weatherContent");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");

const forecastContainer = document.getElementById("forecastContainer");


// Search form event
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    searchWeather(city);
});


// Main function to search weather

async function searchWeather(city) {

    showLoading();

    try {

        // Request weather data from our own backend
        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to fetch weather.");
        }

        // Display current weather
        displayCurrentWeather(data.current);

        // Display five-day forecast
        displayForecast(data.forecast);

        // Change background based on weather
        changeBackground(data.current);

        // Show dashboard
        weatherContent.classList.remove("hidden");
        errorMessage.classList.add("hidden");

    } catch (error) {

        weatherContent.classList.add("hidden");
        showError(getErrorMessage(error));

    } finally {

        hideLoading();

    }

}



// Display current weather
function displayCurrentWeather(data) {

    cityName.textContent = `${data.name}, ${data.sys.country}`;

    currentDate.textContent = new Date().toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    temperature.textContent = `${Math.round(data.main.temp)}°C`;

    weatherDescription.textContent =
        data.weather[0].description;

    weatherIcon.src = getWeatherIcon(data.weather[0].icon);
    weatherIcon.alt = data.weather[0].description;

    humidity.textContent = `${data.main.humidity}%`;

    windSpeed.textContent = `${data.wind.speed} m/s`;

    pressure.textContent = `${data.main.pressure} hPa`;
}


// Get weather icon URL
function getWeatherIcon(iconCode) {

    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

}


// Display five-day forecast
function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const timezoneOffset = data.city.timezone;

    // Group forecast entries by the city's local date
    const dailyForecasts = {};

    data.list.forEach(function (item) {

        const localDate = new Date(
            (item.dt + timezoneOffset) * 1000
        );

        const dateKey = localDate.toISOString().slice(0, 10);

        if (!dailyForecasts[dateKey]) {
            dailyForecasts[dateKey] = [];
        }

        dailyForecasts[dateKey].push(item);

    });

    // Select one forecast near 12 PM for each day
    const forecastDays = Object.values(dailyForecasts)
        .map(function (dayItems) {

            return dayItems.reduce(function (closest, item) {

                const itemHour = new Date(
                    (item.dt + timezoneOffset) * 1000
                ).getUTCHours();

                const closestHour = new Date(
                    (closest.dt + timezoneOffset) * 1000
                ).getUTCHours();

                return Math.abs(itemHour - 12) <
                    Math.abs(closestHour - 12)
                    ? item
                    : closest;

            });

        })
        .slice(0, 5);


    forecastDays.forEach(function (day) {

        const localDate = new Date(
            (day.dt + timezoneOffset) * 1000
        );

        const dayName = localDate.toLocaleDateString(
            "en-US",
            {
                weekday: "short",
                timeZone: "UTC"
            }
        );

        const icon = getWeatherIcon(day.weather[0].icon);

        const description = day.weather[0].description;

        const temp = Math.round(day.main.temp);

        const forecastCard = document.createElement("div");

        forecastCard.classList.add("forecast-card");

        forecastCard.innerHTML = `
            <p class="forecast-day">${dayName}</p>

            <img src="${icon}" alt="${description}">

            <p class="forecast-description">${description}</p>

            <p class="forecast-temperature">${temp}°C</p>
        `;

        forecastContainer.appendChild(forecastCard);

    });

}


// Change background according to weather
function changeBackground(data) {

    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rainy",
        "snowy",
        "night"
    );

    const weatherMain = data.weather[0].main.toLowerCase();
    const iconCode = data.weather[0].icon;

    // OpenWeatherMap icon codes ending in "n" indicate nighttime
    if (iconCode.endsWith("n")) {
        document.body.classList.add("night");
        return;
    }

    if (weatherMain.includes("clear")) {
        document.body.classList.add("sunny");

    } else if (
        weatherMain.includes("cloud") ||
        weatherMain.includes("mist") ||
        weatherMain.includes("fog") ||
        weatherMain.includes("haze")
    ) {
        document.body.classList.add("cloudy");

    } else if (
        weatherMain.includes("rain") ||
        weatherMain.includes("drizzle") ||
        weatherMain.includes("thunderstorm")
    ) {
        document.body.classList.add("rainy");

    } else if (weatherMain.includes("snow")) {
        document.body.classList.add("snowy");

    } else {
        document.body.classList.add("cloudy");
    }

}


// Show loading spinner
function showLoading() {

    loading.classList.remove("hidden");
    weatherContent.classList.add("hidden");
    errorMessage.classList.add("hidden");

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

}


// Hide loading spinner
function hideLoading() {

    loading.classList.add("hidden");

    searchBtn.disabled = false;
    searchBtn.textContent = "Search";

}


// Display error message
function showError(message) {

    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");

}


// Handle API and network errors
function getErrorMessage(error) {

    if (!navigator.onLine) {
        return "No internet connection. Please check your network.";
    }

    if (error.message === "city not found") {
        return "City not found. Please check the spelling and try again.";
    }

    if (error.message === "invalid api key") {
        return "Invalid API key. Please check your OpenWeatherMap API key.";
    }

    if (error.message === "unauthorized") {
        return "Your API key is not authorized yet. Please check it and try again later.";
    }

    return error.message || "Something went wrong. Please try again.";

}
