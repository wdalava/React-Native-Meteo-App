import * as Location from "expo-location";

export const getUserLocation = async () => {
  const { status } = await Location.getForegroundPermissionsAsync();

  if (status !== "granted") {
    const { status: newStatus } =
      await Location.requestForegroundPermissionsAsync();

    if (newStatus !== "granted") {
      throw new Error("Permission non accordée");
    }
  }

  const location = await Location.getCurrentPositionAsync();

  return location.coords;
};
