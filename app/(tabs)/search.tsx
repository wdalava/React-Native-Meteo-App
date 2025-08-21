import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Dimensions,
  StatusBar,
  Alert,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function Search() {
  const [searchCity, setSearchCity] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const validateCityInput = (city) => {
    const trimmed = city.trim();
    if (!trimmed)
      return { isValid: false, message: "Veuillez entrer une ville" };
    if (trimmed.length < 2)
      return {
        isValid: false,
        message: "Le nom de la ville doit contenir au moins 2 caractères",
      };
    if (trimmed.length > 50)
      return { isValid: false, message: "Le nom de la ville est trop long" };
    return { isValid: true };
  };

  const handleSearchPress = async () => {
    const validation = validateCityInput(searchCity);

    if (!validation.isValid) {
      Alert.alert("Erreur", validation.message);
      return;
    }

    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const trimmedCity = searchCity.trim();

      await router.push({
        pathname: "/cityWeatherScreen",
        params: { city: trimmedCity },
      });

      setSearchCity("");
    } catch (error) {
      console.error("Erreur de navigation:", error);
      Alert.alert("Erreur", "Impossible d'accéder aux informations météo");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitEditing = () => {
    handleSearchPress();
  };

  const handleClearInput = () => {
    setSearchCity("");
  };

  const isButtonDisabled = !searchCity.trim() || isLoading;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor="#020B31" />
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Recherche Météo</Text>
          <Text style={styles.subtitle}>
            Trouvez la météo de n'importe quelle ville
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Entrez le nom d'une ville..."
              placeholderTextColor="rgba(255, 255, 255, 0.5)"
              value={searchCity}
              onChangeText={setSearchCity}
              onSubmitEditing={handleSubmitEditing}
              returnKeyType="search"
              autoCapitalize="words"
              autoCorrect={false}
              editable={!isLoading}
              maxLength={50}
            />
            {searchCity.length > 0 && !isLoading && (
              <Pressable style={styles.clearButton} onPress={handleClearInput}>
                <MaterialCommunityIcons
                  name="close-circle"
                  size={20}
                  color="rgba(255, 255, 255, 0.6)"
                />
              </Pressable>
            )}
          </View>

          <Pressable
            style={[
              styles.searchButton,
              isButtonDisabled && styles.searchButtonDisabled,
            ]}
            onPress={handleSearchPress}
            disabled={isButtonDisabled}
          >
            {isLoading ? (
              <MaterialCommunityIcons
                name="loading"
                size={30}
                color="rgba(255, 255, 255, 0.6)"
              />
            ) : (
              <MaterialCommunityIcons
                name="magnify"
                size={30}
                color={isButtonDisabled ? "rgba(255, 255, 255, 0.3)" : "#fff"}
              />
            )}
          </Pressable>
        </View>

        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            Appuyez sur la loupe ou touche Entrée pour rechercher
          </Text>
        </View>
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
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  headerContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 16,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 30,
  },
  inputContainer: {
    flex: 1,
    position: "relative",
  },
  input: {
    backgroundColor: "#545973",
    height: 58,
    borderRadius: 29,
    paddingHorizontal: 24,
    paddingRight: 50,
    fontSize: 18,
    color: "#fff",
  },
  clearButton: {
    position: "absolute",
    right: 15,
    top: 19,
    padding: 5,
  },
  searchButton: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#545973",
    borderRadius: 29,
    width: 58,
    height: 58,
  },
  searchButtonDisabled: {
    backgroundColor: "rgba(84, 89, 115, 0.5)",
  },
  instructionsContainer: {
    alignItems: "center",
    paddingHorizontal: 20,
  },
  instructionsText: {
    color: "rgba(255, 255, 255, 0.6)",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
