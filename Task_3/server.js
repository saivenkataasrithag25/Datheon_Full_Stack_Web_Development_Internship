
const express = require("express");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.OPENWEATHER_API_KEY;

const CURRENT_WEATHER_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast";

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Weather API route
app.get("/api/weather", async (req, res) => {
    const city = req.query.city;

    if (!city || !city.trim()) {
        return res.status(400).json({
            message: "Please provide a city name."
        });
    }

    if (!API_KEY) {
        return res.status(500).json({
            message: "OpenWeatherMap API key is missing."
        });
    }

    try {
        const encodedCity = encodeURIComponent(city.trim());

        const [currentResponse, forecastResponse] =
            await Promise.all([
                fetch(
                    `${CURRENT_WEATHER_URL}?q=${encodedCity}&appid=${API_KEY}&units=metric`
                ),
                fetch(
                    `${FORECAST_URL}?q=${encodedCity}&appid=${API_KEY}&units=metric`
                )
            ]);

        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();

        if (!currentResponse.ok) {
            return res.status(currentResponse.status).json({
                message: currentData.message || "Weather request failed."
            });
        }

        if (!forecastResponse.ok) {
            return res.status(forecastResponse.status).json({
                message: forecastData.message || "Forecast request failed."
            });
        }

        return res.json({
            current: currentData,
            forecast: forecastData
        });

    } catch (error) {
        console.error("Weather API error:", error);

        return res.status(500).json({
            message: "Unable to connect to weather service."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Weather Telemetry running at http://localhost:${PORT}`);
});
