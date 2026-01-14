import { useCallback, useEffect, useRef, useState } from "react";
import * as Location from "expo-location";

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;
const TEMPERATURE_UNIT = "C";
const TEMPERATURE_QUERY = "celsius";
const WEATHER_ENDPOINT = "https://api.open-meteo.com/v1/forecast";

type WeatherMeta = {
  labelKey: WeatherLabelKey;
  iconName: string;
};

type CurrentConditions = {
  temperature: number;
  unit: typeof TEMPERATURE_UNIT;
  labelKey: WeatherLabelKey;
  iconName: string;
};

type WeatherLabelKey =
  | "clear"
  | "mostlyClear"
  | "partlyCloudy"
  | "overcast"
  | "fog"
  | "drizzle"
  | "freezingDrizzle"
  | "rain"
  | "heavyRain"
  | "freezingRain"
  | "snow"
  | "heavySnow"
  | "snowGrains"
  | "rainShowers"
  | "heavyShowers"
  | "snowShowers"
  | "thunderstorm"
  | "cloudy";

type WeatherResponse = {
  current_weather?: {
    temperature: number;
    weathercode: number;
    is_day?: number;
  };
};

const getWeatherMeta = (code?: number, isDay?: boolean): WeatherMeta => {
  if (code === 0) {
    return {
      labelKey: "clear",
      iconName: isDay ? "weather-sunny" : "weather-night",
    };
  }
  if (code === 1) {
    return {
      labelKey: "mostlyClear",
      iconName: isDay ? "weather-partly-cloudy" : "weather-night-partly-cloudy",
    };
  }
  if (code === 2) {
    return { labelKey: "partlyCloudy", iconName: "weather-partly-cloudy" };
  }
  if (code === 3) {
    return { labelKey: "overcast", iconName: "weather-cloudy" };
  }
  if (code === 45 || code === 48) {
    return { labelKey: "fog", iconName: "weather-fog" };
  }
  if (code === 51 || code === 53 || code === 55) {
    return { labelKey: "drizzle", iconName: "weather-rainy" };
  }
  if (code === 56 || code === 57) {
    return { labelKey: "freezingDrizzle", iconName: "weather-snowy-rainy" };
  }
  if (code === 61 || code === 63) {
    return { labelKey: "rain", iconName: "weather-rainy" };
  }
  if (code === 65) {
    return { labelKey: "heavyRain", iconName: "weather-pouring" };
  }
  if (code === 66 || code === 67) {
    return { labelKey: "freezingRain", iconName: "weather-hail" };
  }
  if (code === 71 || code === 73) {
    return { labelKey: "snow", iconName: "weather-snowy" };
  }
  if (code === 75) {
    return { labelKey: "heavySnow", iconName: "weather-snowy-heavy" };
  }
  if (code === 77) {
    return { labelKey: "snowGrains", iconName: "weather-snowy" };
  }
  if (code === 80 || code === 81) {
    return { labelKey: "rainShowers", iconName: "weather-rainy" };
  }
  if (code === 82) {
    return { labelKey: "heavyShowers", iconName: "weather-pouring" };
  }
  if (code === 85 || code === 86) {
    return { labelKey: "snowShowers", iconName: "weather-snowy" };
  }
  if (code === 95) {
    return { labelKey: "thunderstorm", iconName: "weather-lightning" };
  }
  if (code === 96 || code === 99) {
    return { labelKey: "thunderstorm", iconName: "weather-lightning-rainy" };
  }

  return { labelKey: "cloudy", iconName: "weather-cloudy" };
};

export function useCurrentConditions() {
  const [conditions, setConditions] = useState<CurrentConditions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const url =
        `${WEATHER_ENDPOINT}?latitude=${position.coords.latitude}` +
        `&longitude=${position.coords.longitude}` +
        `&current_weather=true&temperature_unit=${TEMPERATURE_QUERY}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Weather request failed");
      }

      const data = (await response.json()) as WeatherResponse;
      const current = data.current_weather;

      if (!current || typeof current.temperature !== "number") {
        throw new Error("Weather unavailable");
      }

      const meta = getWeatherMeta(current.weathercode, current.is_day === 1);

      if (!isMounted.current) {
        return;
      }

      setConditions({
        temperature: current.temperature,
        unit: TEMPERATURE_UNIT,
        labelKey: meta.labelKey,
        iconName: meta.iconName,
      });
      setLoading(false);
    } catch (fetchError) {
      if (!isMounted.current) {
        return;
      }
      setError(fetchError instanceof Error ? fetchError.message : "Weather unavailable");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const start = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (!isMounted.current) {
        return;
      }

      if (status !== "granted") {
        setError("Location permission denied");
        setLoading(false);
        return;
      }

      await refresh();

      if (!isMounted.current) {
        return;
      }

      intervalId = setInterval(() => {
        refresh();
      }, REFRESH_INTERVAL_MS);
    };

    start();

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [refresh]);

  return { conditions, loading, error };
}
