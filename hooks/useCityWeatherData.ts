import { getCombinedWeatherByCity } from "@/services/api";
import { useQuery } from "@tanstack/react-query";

export const useCityWeatherData = (city: string) => {
  return useQuery({
    queryKey: ["city-weather-combined", city],
    queryFn: () => getCombinedWeatherByCity(city),
    enabled: !!city,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
