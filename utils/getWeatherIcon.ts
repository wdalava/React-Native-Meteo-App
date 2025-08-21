import { WEATHER_ICONS } from "./weatherIcons";

export const getWeatherIcon = (weatherCondition) => {
  if (!weatherCondition) return WEATHER_ICONS.default;

  const condition = weatherCondition.main?.toLowerCase();
  return WEATHER_ICONS[condition] || WEATHER_ICONS.default;
};
