import { CurrentWeather } from "@/types/CurrentWeather";
import { ForecastWeather } from "@/types/ForecastWeather";

type coordsProps = {
  longitude: number;
  latitude: number;
};

const API_KEY = "a490d5f9914f3d6680a4b782701beb9d";

export interface CombinedWeatherData {
  current: CurrentWeather;
  forecast: ForecastWeather;
}

// API combinée optimisée avec appels parallèles
export const getCombinedWeatherData = async (
  longitude: number,
  latitude: number
): Promise<CombinedWeatherData> => {
  try {
    // Appels parallèles pour performance maximale
    const [currentRes, forecastRes] = await Promise.all([
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
      ),
      fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
      ),
    ]);

    // Vérification des erreurs
    if (!currentRes.ok) {
      const errorText = currentRes.statusText;
      console.log("Error Current Weather API:", currentRes.status, errorText);
      throw new Error(`Current Weather Error: ${currentRes.status}`);
    }

    if (!forecastRes.ok) {
      const errorText = forecastRes.statusText;
      console.log("Error Forecast API:", forecastRes.status, errorText);
      throw new Error(`Forecast Error: ${forecastRes.status}`);
    }

    // Parsing des données en parallèle
    const [currentData, forecastData] = await Promise.all([
      currentRes.json() as Promise<CurrentWeather>,
      forecastRes.json() as Promise<ForecastWeather>,
    ]);

    return {
      current: currentData,
      forecast: forecastData,
    };
  } catch (error: any) {
    console.log("getCombinedWeatherData:", error.message);
    throw error;
  }
};

// API combiné pour obtenir les info avec la ville
export const getCombinedWeatherByCity = async (
  city: string
): Promise<CombinedWeatherData> => {
  try {
    // Appels parallèles pour performance maximale
    const [currentRes, forecastRes] = await Promise.all([
      fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
      ),
      fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
      ),
    ]);

    // errors verifications
    if (!currentRes.ok) {
      const errorText = currentRes.statusText;
      console.log("Error Current Weather API:", currentRes.status, errorText);
      throw new Error(`Current Weather Error: ${currentRes.status}`);
    }

    if (!forecastRes.ok) {
      const errorText = forecastRes.statusText;
      console.log("Error Forecast API:", forecastRes.status, errorText);
      throw new Error(`Forecast Error: ${forecastRes.status}`);
    }

    // Parsing data
    const [currentData, forecastData] = await Promise.all([
      currentRes.json() as Promise<CurrentWeather>,
      forecastRes.json() as Promise<ForecastWeather>,
    ]);

    return {
      current: currentData,
      forecast: forecastData,
    };
  } catch (error: any) {
    console.log("getWeatherByCity:", error.message);
    throw error;
  }
};
