import { useUserWeatherData } from "./useUserWeatherData";

export const useUserWeather = (longitude: number, latitude: number) => {
  const query = useUserWeatherData(longitude, latitude);

  return {
    ...query,
    data: query.data?.current,
  };
};
