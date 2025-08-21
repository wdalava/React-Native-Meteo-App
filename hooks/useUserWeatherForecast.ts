import { useUserWeatherData } from "./useUserWeatherData";

export const useUserWeatherForecast = (longitude: number, latitude: number) => {
  const query = useUserWeatherData(longitude, latitude);

  return {
    ...query,
    data: query.data?.forecast,
  };
};
