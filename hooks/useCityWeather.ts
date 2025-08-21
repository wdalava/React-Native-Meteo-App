import { useCityWeatherData } from "./useCityWeatherData";

export const useCityWeather = (city: string) => {
  const query = useCityWeatherData(city);

  return {
    ...query,
    data: query.data?.current,
  };
};
