import { getUserLocation } from "@/utils/getUserLocation";
import { useQuery } from "@tanstack/react-query";

export const useUserLocation = () => {
  return useQuery({
    queryKey: ["userLocation"],
    queryFn: getUserLocation,
  });
};
