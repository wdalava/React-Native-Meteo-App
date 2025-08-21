import { getCombinedWeatherData, CombinedWeatherData } from "@/services/api";
import { useQuery } from "@tanstack/react-query";

export const useUserWeatherData = (longitude: number, latitude: number) => {
  return useQuery<CombinedWeatherData>({
    queryKey: ["weather-combined", longitude, latitude],
    queryFn: () => getCombinedWeatherData(longitude, latitude),
    enabled: !!longitude && !!latitude,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};
