import { ErrorState } from "@/components/ErrorState";
import { LoadingState } from "@/components/LoadingState";
import { useCityWeather } from "@/hooks/useCityWeather";
import { useCityWeatherForecast } from "@/hooks/useCityWeatherForecast";
import { converToKm } from "@/utils/convertToKm";
import { getToday } from "@/utils/getToday";
import { getWeatherIcon } from "@/utils/getWeatherIcon";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useCallback } from "react";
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
import { MaterialCommunityIcons } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function CityWeatherScreen() {
  const { city } = useLocalSearchParams();
  const router = useRouter();
  const [selectedForecast, setSelectedForecast] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: cityWeather,
    isLoading: cityWeatherLoading,
    error: cityWeatherError,
    refetch: cityWeatherRefetch,
  } = useCityWeather(city);

  const {
    data: cityWeatherForecast,
    isLoading: cityWeatherForecastLoading,
    error: cityWeatherForecastError,
    refetch: cityWeatherForecastRefetch,
  } = useCityWeatherForecast(city);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([cityWeatherRefetch(), cityWeatherForecastRefetch()]);
    } catch (error) {
      console.error("Erreur lors du refresh:", error);
      Alert.alert("Erreur", "Impossible de rafraîchir les données météo");
    } finally {
      setRefreshing(false);
    }
  }, [cityWeatherRefetch, cityWeatherForecastRefetch]);

  const handleRetry = useCallback(() => {
    router.back();
  }, [router]);

  const handleBackPress = useCallback(() => {
    router.back();
  }, [router]);

  const renderForecastItem = useCallback(
    ({ item, index }) => {
      const isActive = item === selectedForecast;
      const itemWeatherIcon = getWeatherIcon(item.weather?.[0]);

      return (
        <Pressable
          style={[styles.forecastItem, isActive && styles.forecastItemActive]}
          onPress={() => setSelectedForecast(item)}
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
                {
                  borderColor: isActive ? "#fff" : "rgba(255, 255, 255, .3)",
                },
              ]}
            />
          </View>
        </Pressable>
      );
    },
    [selectedForecast]
  );

  const renderWeatherContent = useCallback(
    () => (
      <View style={styles.weatherInfoContainer}>
        {/* Weather Image */}
        <View style={styles.weatherImageContainer}>
          <Image
            source={getWeatherIcon(cityWeather?.weather?.[0])}
            style={styles.weatherImage}
            resizeMode="contain"
          />
          <Text style={styles.weatherDescription}>
            {cityWeather?.weather?.[0]?.description || "Conditions inconnues"}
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
              {cityWeather?.wind?.speed
                ? `${converToKm(cityWeather.wind.speed)} km/h`
                : "N/A"}
            </Text>
          </View>

          <View style={styles.weatherInfoTemp}>
            <Text style={styles.weatherInfoTempText}>
              {cityWeather?.main?.temp
                ? Math.round(cityWeather.main.temp)
                : "--"}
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
              {cityWeather?.main?.humidity
                ? `${cityWeather.main.humidity}%`
                : "N/A"}
            </Text>
          </View>
        </View>

        {/* Additional Info */}
        <View style={styles.additionalInfo}>
          <View style={styles.additionalInfoRow}>
            <Text style={styles.feelsLikeText}>
              Ressenti:{" "}
              {cityWeather?.main?.feels_like
                ? `${Math.round(cityWeather.main.feels_like)}°`
                : "N/A"}
            </Text>
            <Text style={styles.feelsLikeText}>
              Pression:{" "}
              {cityWeather?.main?.pressure
                ? `${cityWeather.main.pressure} hPa`
                : "N/A"}
            </Text>
          </View>
        </View>

        {/* Forecast Section */}
        {cityWeatherForecast?.list?.length > 0 && (
          <View style={styles.forecastContainer}>
            <Text style={styles.forecastTitle}>Prévisions sur 24h</Text>
            <FlatList
              data={cityWeatherForecast.list.slice(0, 8)}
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
            />
          </View>
        )}
      </View>
    ),
    [cityWeather, cityWeatherForecast, renderForecastItem]
  );

  const isLoading = (cityWeatherLoading || cityWeatherForecastLoading) && city;
  const hasError = (cityWeatherError || cityWeatherForecastError) && city;

  if (!city) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={64}
            color="#ff6b6b"
          />
          <Text style={styles.errorTitle}>Aucune ville spécifiée</Text>
          <Text style={styles.errorSubtitle}>
            Veuillez retourner à la recherche
          </Text>
          <Pressable style={styles.retryButton} onPress={handleBackPress}>
            <Text style={styles.retryButtonText}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <LoadingState />
      </SafeAreaView>
    );
  }

  if (hasError) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#020B31" />
        <ErrorState onRetry={handleRetry} text="Revenir" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#020B31" />

      <View style={styles.container}>
        {/* Header with Back Button */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={handleBackPress}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </Pressable>

          <View style={styles.headerInfo}>
            <Text style={styles.weatherName} numberOfLines={1}>
              {cityWeather?.name || "Localisation inconnue"}
            </Text>
            <Text style={styles.getDay}>{getToday()}</Text>
          </View>

          <View style={styles.headerSpacer} />
        </View>

        {/* Weather Content with Refresh */}
        <FlatList
          data={[{ key: "weather-content" }]}
          renderItem={renderWeatherContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#fff"
              colors={["#fff"]}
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  headerInfo: {
    alignItems: "center",
    flex: 1,
  },
  headerSpacer: {
    width: 40,
  },
  weatherName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "600",
  },
  getDay: {
    color: "#ffffff42",
    fontSize: 14,
    marginTop: 4,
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
    fontWeight: "300",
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
  },
  additionalInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  feelsLikeText: {
    color: "#ffffff80",
    fontSize: 15,
  },
  forecastContainer: {
    width: "100%",
    marginTop: 20,
  },
  forecastTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
    paddingHorizontal: 20,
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  errorTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "600",
    marginTop: 20,
    textAlign: "center",
  },
  errorSubtitle: {
    color: "#ffffff80",
    fontSize: 16,
    marginTop: 10,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#545973",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 30,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
