import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { NoLocationState } from "@/components/NoLocationState";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useUserWeather } from "@/hooks/useUserWeather";
import { useUserWeatherForecast } from "@/hooks/useUserWeatherForecast";
import { converToKm } from "@/utils/convertToKm";
import { getToday } from "@/utils/getToday";
import { getWeatherIcon } from "@/utils/getWeatherIcon";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  Image,
  Dimensions,
  FlatList,
  Pressable,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const [selectedForecast, setSelectedForecast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: location,
    isLoading: locationLoading,
    error: locationError,
    refetch: refetchLocation,
  } = useUserLocation();

  const {
    data: weather,
    isLoading: weatherLoading,
    error: weatherError,
    refetch: refetchWeather,
  } = useUserWeather(location?.longitude ?? 0, location?.latitude ?? 0);

  const {
    data: weatherForecast,
    isLoading: forecastLoading,
    error: forecastError,
    refetch: refetchForecast,
  } = useUserWeatherForecast(location?.longitude ?? 0, location?.latitude ?? 0);

  const forecastData = useMemo(() => {
    return weatherForecast?.list?.slice(0, 8) || [];
  }, [weatherForecast]);

  // Sélectionner automatiquement le premier élément des prévisions
  useEffect(() => {
    if (forecastData?.length > 0 && !selectedForecast) {
      setSelectedForecast(forecastData[0]);
    }
  }, [forecastData, selectedForecast]);

  const onRefresh = useCallback(async () => {
    if (refreshing) return; // Éviter les refreshs multiples

    setRefreshing(true);
    try {
      const promises = [];

      if (!location || locationError) {
        promises.push(refetchLocation());
      } else {
        promises.push(refetchWeather(), refetchForecast());
      }

      await Promise.all(promises);
    } catch (error) {
      console.error("Erreur lors du refresh:", error);
      Alert.alert(
        "Erreur de rafraîchissement",
        "Impossible de rafraîchir les données météo. Vérifiez votre connexion internet.",
        [{ text: "OK" }]
      );
    } finally {
      setRefreshing(false);
    }
  }, [
    refreshing,
    location,
    locationError,
    refetchLocation,
    refetchWeather,
    refetchForecast,
  ]);

  const handleRetry = useCallback(() => {
    if (!location || locationError) {
      refetchLocation();
    } else {
      onRefresh();
    }
  }, [location, locationError, refetchLocation, onRefresh]);

  const handleForecastSelect = useCallback((item) => {
    setSelectedForecast(item);
  }, []);

  const renderForecastItem = useCallback(
    ({ item }) => {
      const isActive = item === selectedForecast;
      const itemWeatherIcon = getWeatherIcon(item.weather?.[0]);

      return (
        <Pressable
          style={[styles.forecastItem, isActive && styles.forecastItemActive]}
          onPress={() => handleForecastSelect(item)}
          accessibilityRole="button"
          accessibilityLabel={`Prévision pour ${new Date(
            item.dt_txt
          ).toLocaleTimeString()}`}
        >
          <Text
            style={[styles.forecastTime, isActive && styles.forecastTimeActive]}
          >
            {new Date(item.dt_txt).toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>

          <View style={styles.forecastImageContainer}>
            <Image
              source={itemWeatherIcon}
              style={styles.forecastImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.forecastTempContainer}>
            <Text
              style={[
                styles.forecastTemp,
                isActive && styles.forecastTempActive,
              ]}
            >
              {item.main?.temp ? Math.round(item.main.temp) : "--"}
            </Text>
            <View
              style={[
                styles.miniCelcius,
                { borderColor: isActive ? "#fff" : "rgba(255, 255, 255, .3)" },
              ]}
            />
          </View>
        </Pressable>
      );
    },
    [selectedForecast, handleForecastSelect]
  );

  const renderWeatherContent = useCallback(
    () => (
      <View style={styles.weatherInfoContainer}>
        {/* Weather Image */}
        <View style={styles.weatherImageContainer}>
          <Image
            source={getWeatherIcon(weather?.weather?.[0])}
            style={styles.weatherImage}
            resizeMode="contain"
          />
          <Text style={styles.weatherDescription}>
            {weather?.weather?.[0]?.description || "Conditions inconnues"}
          </Text>
        </View>

        {/* Main Weather Info */}
        <View style={styles.weatherInfo}>
          <View style={styles.weatherInfoItem}>
            <MaterialCommunityIcons
              name="weather-windy"
              size={24}
              color="#8c8c8c"
            />
            <Text style={styles.weatherInfoTitle}>Vent</Text>
            <Text style={styles.weatherInfoText}>
              {weather?.wind?.speed
                ? `${converToKm(weather.wind.speed)} km/h`
                : "N/A"}
            </Text>
          </View>

          <View style={styles.weatherInfoTemp}>
            <Text style={styles.weatherInfoTempText}>
              {weather?.main?.temp ? Math.round(weather.main.temp) : "--"}
            </Text>
            <View style={styles.celcius} />
          </View>

          <View style={styles.weatherInfoItem}>
            <MaterialCommunityIcons
              name="water-percent"
              size={24}
              color="#8c8c8c"
            />
            <Text style={styles.weatherInfoTitle}>Humidité</Text>
            <Text style={styles.weatherInfoText}>
              {weather?.main?.humidity ? `${weather.main.humidity}%` : "N/A"}
            </Text>
          </View>
        </View>

        {/* Additional Info */}
        <View style={styles.additionalInfo}>
          <View style={styles.additionalInfoRow}>
            <View style={styles.infoItem}>
              <MaterialCommunityIcons
                name="thermometer"
                size={20}
                color="#8c8c8c"
              />
              <Text style={styles.feelsLikeText}>
                Ressenti:{" "}
                {weather?.main?.feels_like
                  ? `${Math.round(weather.main.feels_like)}°`
                  : "N/A"}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="gauge" size={20} color="#8c8c8c" />
              <Text style={styles.feelsLikeText}>
                Pression:{" "}
                {weather?.main?.pressure
                  ? `${weather.main.pressure} hPa`
                  : "N/A"}
              </Text>
            </View>
          </View>

          {weather?.visibility && (
            <View style={styles.infoItem}>
              <MaterialCommunityIcons name="eye" size={20} color="#8c8c8c" />
              <Text style={styles.feelsLikeText}>
                Visibilité: {Math.round(weather.visibility / 1000)} km
              </Text>
            </View>
          )}
        </View>

        {/* Forecast Section */}
        {forecastData?.length > 0 && (
          <View style={styles.forecastContainer}>
            <View style={styles.forecastHeader}>
              <MaterialCommunityIcons
                name="clock-time-four-outline"
                size={24}
                color="#fff"
              />
              <Text style={styles.forecastTitle}>Prévisions sur 24h</Text>
            </View>
            <FlatList
              data={forecastData}
              keyExtractor={(item, index) => `${item.dt}-${index}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.forecastList}
              renderItem={renderForecastItem}
              getItemLayout={(data, index) => ({
                length: 92,
                offset: 92 * index,
                index,
              })}
              maxToRenderPerBatch={8}
              windowSize={10}
            />
          </View>
        )}
      </View>
    ),
    [weather, forecastData, renderForecastItem]
  );

  // États combinés pour une meilleure UX
  const isInitialLoading = locationLoading || (weatherLoading && !weather);
  const hasLocationError = locationError || !location;
  const hasWeatherError =
    (weatherError || forecastError) &&
    !weatherError?.message?.includes("Network");

  // Gestion des erreurs de localisation
  if (hasLocationError && !locationLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <NoLocationState onRetry={handleRetry} />
      </SafeAreaView>
    );
  }

  // Chargement initial
  if (isInitialLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <LoadingState />
      </SafeAreaView>
    );
  }

  // Erreurs météo (mais gardons les données en cache si disponibles)
  if (hasWeatherError && !weather) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <ErrorState
          onRetry={handleRetry}
          text="Réessayer"
          message="Impossible de récupérer les données météo"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#020B31" />

      <View style={styles.container}>
        {/* Header avec indicateur de statut */}
        <View style={styles.header}>
          <View style={styles.locationContainer}>
            <MaterialCommunityIcons
              name="map-marker"
              size={20}
              color={hasWeatherError ? "#ff6b6b" : "#4CAF50"}
            />
            <Text style={styles.weatherName} numberOfLines={1}>
              {weather?.name || location?.city || "Position actuelle"}
            </Text>
          </View>
          <Text style={styles.getDay}>{getToday()}</Text>

          {/* Indicateur de problème réseau */}
          {hasWeatherError && (
            <View style={styles.networkIndicator}>
              <MaterialCommunityIcons
                name="wifi-off"
                size={16}
                color="#ff6b6b"
              />
              <Text style={styles.networkText}>Données en cache</Text>
            </View>
          )}
        </View>

        {/* Contenu principal */}
        <FlatList
          data={[{ key: "weather-content" }]}
          renderItem={renderWeatherContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#fff"
              colors={["#fff"]}
              title="Actualisation..."
              titleColor="#fff"
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#020B31",
  },
  container: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  weatherName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  getDay: {
    color: "#ffffff60",
    fontSize: 14,
  },
  networkIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 107, 107, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  networkText: {
    color: "#ff6b6b",
    fontSize: 12,
    fontWeight: "500",
  },
  scrollContent: {
    paddingBottom: 20,
  },
  weatherInfoContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  weatherImageContainer: {
    justifyContent: "center",
    alignItems: "center",
    height: 250,
    marginVertical: 20,
  },
  weatherImage: {
    width: width * 0.6,
    height: 180,
  },
  weatherDescription: {
    color: "#ffffff80",
    fontSize: 16,
    textTransform: "capitalize",
    marginTop: 10,
    fontWeight: "500",
  },
  weatherInfo: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  weatherInfoTemp: {
    position: "relative",
    alignItems: "center",
  },
  weatherInfoTempText: {
    color: "#fff",
    fontSize: 120,
    fontWeight: "100",
  },
  weatherInfoItem: {
    alignItems: "center",
    gap: 8,
    minWidth: 80,
  },
  weatherInfoText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "400",
  },
  weatherInfoTitle: {
    color: "#8c8c8c",
    fontSize: 14,
    fontWeight: "300",
  },
  celcius: {
    position: "absolute",
    height: 16,
    width: 16,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 8,
    right: -20,
    top: 15,
  },
  additionalInfo: {
    marginBottom: 40,
    width: "100%",
    gap: 15,
  },
  additionalInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "center",
  },
  feelsLikeText: {
    color: "#ffffff80",
    fontSize: 14,
    fontWeight: "400",
  },
  forecastContainer: {
    width: "100%",
    marginTop: 20,
  },
  forecastHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  forecastTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  forecastList: {
    gap: 12,
    paddingHorizontal: 20,
  },
  forecastItem: {
    alignItems: "center",
    backgroundColor: "rgba(95, 116, 156, 0.2)",
    width: 80,
    height: 130,
    borderRadius: 25,
    justifyContent: "space-between",
    paddingVertical: 15,
  },
  forecastItemActive: {
    backgroundColor: "rgba(95, 116, 156, 1)",
    shadowOpacity: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowColor: "#010720ff",
    shadowRadius: 8,
    elevation: 10,
  },
  forecastTime: {
    color: "rgba(255, 255, 255, .3)",
    fontSize: 12,
  },
  forecastTimeActive: {
    color: "rgba(255, 255, 255, 1)",
  },
  forecastImageContainer: {
    width: 50,
    height: 50,
  },
  forecastImage: {
    width: "100%",
    height: "100%",
  },
  forecastTempContainer: {
    position: "relative",
    alignItems: "center",
  },
  forecastTemp: {
    color: "rgba(255, 255, 255, .3)",
    fontSize: 16,
  },
  forecastTempActive: {
    color: "rgba(255, 255, 255, 1)",
  },
  miniCelcius: {
    position: "absolute",
    width: 5,
    height: 5,
    borderWidth: 0.5,
    borderRadius: 2.5,
    right: -8,
    top: -1,
  },
});
