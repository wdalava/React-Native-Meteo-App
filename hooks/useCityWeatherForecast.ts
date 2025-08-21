import { useCityWeatherData } from "./useCityWeatherData";

export const useCityWeatherForecast = (city: string) => {
  const query = useCityWeatherData(city);

  return {
    ...query,
    data: query.data?.forecast,
  };
};
